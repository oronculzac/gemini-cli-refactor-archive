/**
 * @license
 * Copyright 2026 Google LLC
 * SPDX-License-Identifier: Apache-2.0
 */

import { existsSync } from 'node:fs';
import { mkdir, readFile, rm, writeFile } from 'node:fs/promises';
import { spawnSync } from 'node:child_process';
import { createRequire } from 'node:module';
import { dirname, join, relative, resolve, sep } from 'node:path';
import process from 'node:process';
import { findLatestHandoff, getArgValue } from './lib/workflow.js';

const require = createRequire(import.meta.url);
const { parseYaml, stringifyYaml } = require('./node/lib/yaml.js');

const repoRoot = process.cwd();
const workflowStateFiles = [
  'workflow/state/active-session.yaml',
  'workflow/state/decision-log.ndjson',
  'workflow/state/generated/CURRENT_SLICE.md',
  'workflow/state/generated/GIT_PREFLIGHT.md',
  'workflow/state/generated/NEXT_SESSION_PROMPT.md',
  'workflow/state/.session.lock',
];
const legacySidecarPrefixes = ['docs/process/'];

function extractSection(content, heading) {
  const escapedHeading = heading.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
  const headerMatch = new RegExp(`^## ${escapedHeading}\\s*$`, 'm').exec(
    content,
  );
  if (!headerMatch) {
    return '';
  }

  const sectionStart = headerMatch.index + headerMatch[0].length;
  const remaining = content.slice(sectionStart);
  const nextHeaderOffset = remaining.search(/^## /m);
  return (
    nextHeaderOffset >= 0 ? remaining.slice(0, nextHeaderOffset) : remaining
  ).trim();
}

function normalizeRepoPath(filePath) {
  const normalized = relative(repoRoot, resolve(repoRoot, filePath));
  if (
    normalized === '' ||
    normalized.startsWith('..') ||
    normalized.includes(`..${sep}`)
  ) {
    return undefined;
  }
  return normalized.split(sep).join('/');
}

function extractLinkedRepoPaths(section) {
  const matches = section.matchAll(/\]\((\/[^):]+)(?::\d+)?\)/g);
  return [
    ...new Set(
      [...matches]
        .map((match) => normalizeRepoPath(match[1]))
        .filter((value) => value !== undefined),
    ),
  ];
}

function extractWritableScopeSection(currentSlice) {
  const scopeStart = currentSlice.indexOf('- writable scope');
  if (scopeStart < 0) {
    return currentSlice;
  }

  const afterScope = currentSlice.slice(scopeStart);
  const hypothesisStart = afterScope.indexOf('\n- hypothesis:');
  return hypothesisStart >= 0
    ? afterScope.slice(0, hypothesisStart)
    : afterScope;
}

function extractHandoffScopes(currentSlice) {
  const scopeSection = extractWritableScopeSection(currentSlice);
  const linkedPaths = extractLinkedRepoPaths(scopeSection);
  const primaryPaths = linkedPaths.filter(
    (filePath) =>
      !legacySidecarPrefixes.some((prefix) => filePath.startsWith(prefix)),
  );
  if (primaryPaths.length > 0) {
    return primaryPaths;
  }
  return linkedPaths.length > 0 ? linkedPaths : ['docs/process'];
}

function extractListField(section, fieldName) {
  const lines = section.split('\n');
  const startIndex = lines.findIndex((line) =>
    line.startsWith(`- ${fieldName}:`),
  );
  if (startIndex < 0) {
    return '';
  }

  const firstLine = lines[startIndex].slice(`- ${fieldName}:`.length).trim();
  const parts = firstLine ? [firstLine] : [];
  for (let i = startIndex + 1; i < lines.length; i += 1) {
    const line = lines[i];
    if (line.startsWith('- ')) {
      break;
    }
    if (line.trim()) {
      parts.push(line.trim());
    }
  }

  return parts.join(' ').replace(/\s+/g, ' ').trim();
}

function truncate(text, maxLength = 220) {
  if (text.length <= maxLength) {
    return text;
  }
  return `${text.slice(0, maxLength - 3)}...`;
}

function handoffHasClosedOutcome(outcome) {
  return /(?:^|\n)\s*-\s*decision:\s*(keep|discard|supported|refuted|inconclusive)\b/i.test(
    outcome,
  );
}

function extractStartSliceScopes(section) {
  return [
    ...new Set(
      [...section.matchAll(/--scope\s+`?([^`\s]+)`?/g)]
        .map((match) => match[1])
        .filter(Boolean),
    ),
  ];
}

async function snapshotFiles(paths) {
  const snapshots = new Map();

  for (const relativePath of paths) {
    const absolutePath = join(repoRoot, relativePath);
    if (!existsSync(absolutePath)) {
      snapshots.set(relativePath, undefined);
      continue;
    }

    snapshots.set(relativePath, await readFile(absolutePath));
  }

  return snapshots;
}

async function restoreFiles(snapshots) {
  for (const [relativePath, content] of snapshots.entries()) {
    const absolutePath = join(repoRoot, relativePath);
    if (content === undefined) {
      await rm(absolutePath, { force: true });
      continue;
    }

    await mkdir(dirname(absolutePath), { recursive: true });
    await writeFile(absolutePath, content);
  }
}

function runWorkflow(args) {
  const result = spawnSync('./scripts/workflow', args, {
    cwd: repoRoot,
    encoding: 'utf8',
  });
  if (result.error) {
    throw result.error;
  }
  return result;
}

async function seedRefactorFlowFromHandoff({ handoffRelPath }) {
  const handoffContent = await readFile(join(repoRoot, handoffRelPath), 'utf8');
  const currentSlice = extractSection(handoffContent, 'Current Slice');
  const validation = extractSection(handoffContent, 'Validation');
  const outcome = extractSection(handoffContent, 'Outcome');
  const nextStep = extractSection(handoffContent, 'Next Step');
  const nextStepScopes = extractStartSliceScopes(nextStep);
  if (handoffHasClosedOutcome(outcome) && nextStepScopes.length === 0) {
    return {
      skipped: true,
      status: 'rerank_required',
      handoffRelPath,
      reason:
        'The handoff records a closed slice and does not contain a concrete next `docs:start-slice --scope ...` command.',
      nextStep: nextStep ? truncate(nextStep) : '(missing)',
    };
  }

  const scopes = extractHandoffScopes(currentSlice);
  const hypothesis =
    extractListField(currentSlice, 'hypothesis') ||
    `Shadow comparison seeded from ${handoffRelPath}`;
  const now = new Date().toISOString();
  const statePath = join(repoRoot, 'workflow/state/active-session.yaml');
  const state = parseYaml(await readFile(statePath, 'utf8'));
  const passLike =
    /\bpassed\b/i.test(validation) || /decision:\s*keep/i.test(outcome);

  state.session = {
    ...state.session,
    status: 'active',
    current_state: 'validating',
    previous_state: 'scoping',
    slice_id: `shadow-${now.replace(/[-:.TZ]/g, '').slice(0, 14)}`,
    hypothesis,
    hypothesis_check: `Shadow-seeded from ${handoffRelPath}`,
    hypothesis_outcome: /decision:\s*keep/i.test(outcome) ? 'supported' : null,
    writable_scope: scopes,
    protected_surfaces_consulted: true,
    validation_plan: ['custom'],
    validation_result: passLike ? 'passed' : 'recorded',
    closeout_ready: passLike,
    blocked_reason: null,
    started_at: now,
    updated_at: now,
  };
  state.validation_log = [
    {
      id: 'shadow-handoff-validation',
      kind: 'custom',
      command: `handoff validation from ${handoffRelPath}`,
      at: now,
      status: passLike ? 'passed' : 'recorded',
      evidence: [
        `validation_section_present=${validation ? 'yes' : 'no'}`,
        `outcome_section_present=${outcome ? 'yes' : 'no'}`,
      ],
    },
  ];
  state.command_log = [
    {
      command: `handoff validation from ${handoffRelPath}`,
      outcome: passLike ? 'pass' : 'recorded',
      at: now,
    },
  ];
  state.history = [
    {
      type: 'shadow-compare',
      at: now,
      slice_id: state.session.slice_id,
      scope: scopes,
      hypothesis,
      source_handoff: handoffRelPath,
    },
  ];

  await writeFile(statePath, `${stringifyYaml(state)}\n`);
  return {
    handoffRelPath,
    hypothesis,
    scopes,
    passLike,
    validationPresent: Boolean(validation),
    outcomePresent: Boolean(outcome),
  };
}

function parseJsonOutput(result) {
  try {
    return result.stdout ? JSON.parse(result.stdout) : undefined;
  } catch {
    return undefined;
  }
}

function formatPrecommitSummary(parsed) {
  if (!parsed) {
    return ['unable to parse RefactorFlow JSON output'];
  }

  const changedFiles = parsed.changedFiles ?? {};
  const generatedDocs = parsed.generatedDocs ?? {};
  const lineBudgets = generatedDocs.lineBudgets ?? {};
  const primaryFailure = parsed.primary_failure;
  const lines = [`ok: ${parsed.ok === true ? 'true' : 'false'}`];

  if (primaryFailure) {
    lines.push(
      `primary failure: ${primaryFailure.kind}: ${primaryFailure.message}`,
    );
  }

  lines.push(
    `failed items: ${(parsed.failed_items ?? []).join(', ') || 'none'}`,
    `source: ${changedFiles.sourceMode ?? 'unknown'}, changed: ${
      changedFiles.changedPaths?.length ?? 0
    }, out-of-scope: ${changedFiles.outOfScopeFiles?.length ?? 0}, unapproved protected: ${
      changedFiles.unapprovedProtectedSurfaceFiles?.length ?? 0
    }`,
    `generated docs fresh: ${
      generatedDocs.freshness?.allMatch === true ? 'yes' : 'no'
    }, within budget: ${lineBudgets.all_within_budget === true ? 'yes' : 'no'}`,
  );

  return lines;
}

async function main() {
  const handoffRelPath =
    getArgValue(process.argv, '--handoff') ?? (await findLatestHandoff());
  const snapshots = await snapshotFiles(workflowStateFiles);
  let seed;
  let refreshResult;
  let precommitResult;

  try {
    seed = await seedRefactorFlowFromHandoff({ handoffRelPath });
    if (!seed.skipped) {
      refreshResult = runWorkflow(['refresh', '--json']);
      precommitResult = runWorkflow(['precommit', '--strict', '--json']);
    }
  } finally {
    await restoreFiles(snapshots);
  }

  if (seed.skipped) {
    process.stdout.write('RefactorFlow handoff shadow comparison\n\n');
    process.stdout.write(`handoff: ${seed.handoffRelPath}\n`);
    process.stdout.write(`status: ${seed.status}\n`);
    process.stdout.write(`reason: ${seed.reason}\n`);
    process.stdout.write(`next step: ${seed.nextStep}\n`);
    process.stdout.write(
      '\nRefactorFlow state was not seeded; existing docs:* checks remain authoritative.\n',
    );
    return;
  }

  const refresh = parseJsonOutput(refreshResult);
  const precommit = parseJsonOutput(precommitResult);

  process.stdout.write('RefactorFlow handoff shadow comparison\n\n');
  process.stdout.write(`handoff: ${handoffRelPath}\n`);
  process.stdout.write(`seeded hypothesis: ${truncate(seed.hypothesis)}\n`);
  process.stdout.write(
    `seeded scopes (${seed.scopes.length}): ${seed.scopes.join(', ')}\n`,
  );
  process.stdout.write(
    `seeded validation: ${seed.passLike ? 'pass-like' : 'recorded-only'}\n`,
  );
  process.stdout.write(
    `generated docs within budget: ${
      refresh?.lineBudgets?.all_within_budget === true ? 'yes' : 'no'
    }\n\n`,
  );
  process.stdout.write(formatPrecommitSummary(precommit).join('\n'));
  process.stdout.write(
    `\n\nRefactorFlow exit code: ${
      precommitResult.status ?? 1
    } (informational only; existing docs:* checks remain authoritative).\n`,
  );
}

main().catch((error) => {
  process.stderr.write(
    `${error instanceof Error ? error.message : String(error)}\n`,
  );
  process.exitCode = 1;
});
