/**
 * @license
 * Copyright 2026 Google LLC
 * SPDX-License-Identifier: Apache-2.0
 */

import { execFileSync } from 'node:child_process';
import { readdir, readFile, writeFile } from 'node:fs/promises';
import path from 'node:path';
import process from 'node:process';

const repoRoot = process.cwd();
const docsProcessDir = path.join(repoRoot, 'docs', 'process');
const baselineBranch = 'codex/baseline-upstream';
const lifecycleEvent = process.env['npm_lifecycle_event'] ?? '';
const checkMode = process.argv.includes('--check');
const IGNORED_DIRTY_PATH_PREFIXES = ['.codex', '.codex/'];
const ALWAYS_ALLOWED_DIRTY_PATH_PREFIXES = ['docs/process/', '.artifacts/'];

function git(args) {
  return execFileSync('git', args, {
    cwd: repoRoot,
    encoding: 'utf8',
  }).trim();
}

function gitRaw(args) {
  return execFileSync('git', args, {
    cwd: repoRoot,
    encoding: 'utf8',
  });
}

function getArgValue(name) {
  const index = process.argv.indexOf(name);
  return index >= 0 ? process.argv[index + 1] : undefined;
}

function getArgValues(name) {
  const values = [];
  for (let i = 0; i < process.argv.length; i += 1) {
    if (process.argv[i] === name && process.argv[i + 1]) {
      values.push(process.argv[i + 1]);
      i += 1;
    }
  }
  return values;
}

function toAbsoluteLink(label, relativePath) {
  return `[${label}](${path.join(repoRoot, relativePath)})`;
}

function normalizeRelativePath(relativePath) {
  const absolutePath = path.resolve(repoRoot, relativePath);
  const normalized = path.relative(repoRoot, absolutePath);
  if (
    normalized.startsWith('..') ||
    path.isAbsolute(normalized) ||
    normalized === ''
  ) {
    throw new Error(
      `Scope "${relativePath}" must stay within the repository root.`,
    );
  }
  return normalized.split(path.sep).join('/');
}

function parseDirtyFile(line) {
  const rawPath = line.slice(3).trim();
  const nextPath = rawPath.includes(' -> ')
    ? rawPath.split(' -> ').at(-1)
    : rawPath;
  if (!nextPath) {
    return '';
  }
  if (nextPath.startsWith('"') && nextPath.endsWith('"')) {
    return JSON.parse(nextPath);
  }
  return nextPath;
}

function getDirtyFiles() {
  const status = gitRaw(['status', '--porcelain=v1', '--untracked-files=all']);
  if (!status) {
    return [];
  }

  return status
    .split('\n')
    .filter(Boolean)
    .map(parseDirtyFile)
    .map((file) => file.split(path.sep).join('/'))
    .filter(
      (file) =>
        file &&
        !IGNORED_DIRTY_PATH_PREFIXES.some(
          (prefix) => file === prefix || file.startsWith(prefix),
        ),
    );
}

function isAlwaysAllowedDirtyPath(file) {
  return ALWAYS_ALLOWED_DIRTY_PATH_PREFIXES.some((prefix) =>
    file.startsWith(prefix),
  );
}

function scopeMatches(file, scope) {
  return scope === '.' || file === scope || file.startsWith(`${scope}/`);
}

function summarizeDirtyArea(file) {
  if (file.startsWith('packages/')) {
    const segments = file.split('/');
    return segments.slice(0, 2).join('/');
  }
  const topLevel = file.split('/');
  return topLevel.length > 1 ? topLevel.slice(0, 2).join('/') : topLevel[0];
}

function enforceStartSliceScopeGuard(handoffRelPath) {
  if (lifecycleEvent !== 'docs:start-slice') {
    return;
  }

  const dirtyFiles = getDirtyFiles();
  if (dirtyFiles.length === 0) {
    return;
  }

  const declaredScopes = getArgValues('--scope')
    .flatMap((value) => value.split(','))
    .map((value) => value.trim())
    .filter(Boolean)
    .map(normalizeRelativePath);

  if (declaredScopes.length === 0) {
    const dirtyAreas = [...new Set(dirtyFiles.map(summarizeDirtyArea))]
      .sort()
      .map((area) => `- ${area}`)
      .join('\n');
    throw new Error(
      [
        'docs:start-slice requires at least one `--scope <relative-path>` when the worktree is dirty.',
        `Handoff: ${handoffRelPath}`,
        'Example:',
        `npm run docs:start-slice -- --handoff ${handoffRelPath} --scope packages/cli`,
        'Dirty areas:',
        dirtyAreas,
        'Commit or discard the current slice before switching packages, or rerun with the actual continuing scope.',
      ].join('\n'),
    );
  }

  const outsideScope = dirtyFiles.filter(
    (file) =>
      !isAlwaysAllowedDirtyPath(file) &&
      !declaredScopes.some((scope) => scopeMatches(file, scope)),
  );

  if (outsideScope.length === 0) {
    return;
  }

  const formattedFiles = outsideScope
    .sort()
    .map((file) => `- ${file}`)
    .join('\n');

  throw new Error(
    [
      'docs:start-slice preflight failed: dirty files exist outside the declared scope.',
      `Declared scope(s): ${declaredScopes.join(', ')}`,
      'Outside scope:',
      formattedFiles,
      'Commit or discard the current slice before switching packages, or rerun with the actual continuing scope.',
      'Note: `docs/process/**` and `.artifacts/**` are treated as sidecar paths and do not need to be declared.',
    ].join('\n'),
  );
}

async function findLatestHandoff() {
  const entries = await readdir(docsProcessDir);
  const handoffs = entries
    .filter(
      (entry) =>
        entry !== 'SESSION_HANDOFF_TEMPLATE.md' &&
        entry.startsWith('SESSION_HANDOFF_') &&
        entry.toLowerCase().endsWith('.md'),
    )
    .sort();

  if (handoffs.length === 0) {
    throw new Error('No SESSION_HANDOFF_*.md file found in docs/process.');
  }

  return path.join('docs', 'process', handoffs[handoffs.length - 1]);
}

function extractSection(content, heading) {
  const header = `## ${heading}`;
  const start = content.indexOf(header);
  if (start < 0) {
    return '';
  }

  const sectionStart = start + header.length;
  const remaining = content.slice(sectionStart);
  const nextHeaderOffset = remaining.search(/\n## /);
  const section =
    nextHeaderOffset >= 0 ? remaining.slice(0, nextHeaderOffset) : remaining;

  return section.trim();
}

function normalizeGeneratedContentForCheck(content) {
  return content
    .replace(/^- refreshed at: `[^`]+`$/gm, '- refreshed at: `<generated>`')
    .replace(
      /## Working Tree\n\n```text\n[\s\S]*?\n```\n\n## Continue Safely/m,
      '## Working Tree\n\n```text\n<git-status>\n```\n\n## Continue Safely',
    );
}

async function main() {
  const handoffRelPath =
    getArgValue('--handoff') ?? (await findLatestHandoff());
  enforceStartSliceScopeGuard(handoffRelPath);
  const handoffAbsPath = path.join(repoRoot, handoffRelPath);
  const handoffName = path.basename(handoffRelPath);
  const handoffContent = await readFile(handoffAbsPath, 'utf8');
  const handoffBody = handoffContent
    .match(/^## Current Slice[\s\S]*$/m)?.[0]
    ?.trim();

  if (!handoffBody) {
    throw new Error(
      `Expected ${handoffRelPath} to contain a "## Current Slice" section.`,
    );
  }

  const now = new Date().toISOString();
  const branch = git(['branch', '--show-current']);
  const statusShort = git(['status', '--short', '--branch']);
  const currentSliceDetails = extractSection(handoffContent, 'Current Slice');
  const nextStep = extractSection(handoffContent, 'Next Step');

  const startCommand = `npm run docs:start-slice -- --handoff ${handoffRelPath} --scope <relative-path>`;
  const refreshCommand = `npm run docs:current-slice -- --handoff ${handoffRelPath}`;
  const closeCommand = `npm run docs:close-slice -- --handoff ${handoffRelPath}`;
  const closeoutAssistCommand = `npm run docs:closeout-assist -- --handoff ${handoffRelPath}`;
  const preCommitCommand = `npm run docs:pre-commit-slice -- --handoff ${handoffRelPath}`;

  const currentSliceContent = `# Current Slice

This file is generated by \`npm run docs:current-slice\`. Do not edit it by hand.

## Session Bootstrap

- refreshed at: \`${now}\`
- branch: \`${branch}\`
- baseline branch: \`${baselineBranch}\`
- latest handoff:
  ${toAbsoluteLink(handoffName, handoffRelPath)}
- handoff path: \`${handoffRelPath}\`
- bootstrap command: \`${startCommand}\`
- refresh command: \`${refreshCommand}\`
- closeout command: \`${closeCommand}\`
- closeout assistant: \`${closeoutAssistCommand}\`
- pre-commit guard: \`${preCommitCommand}\`
- start-slice guard:
  when the worktree is dirty, \`docs:start-slice\` requires one or more
  \`--scope\` paths and fails if dirty files outside those scopes exist;
  \`docs/process/**\` and \`.artifacts/**\` are treated as allowed sidecars
- next session prompt:
  ${toAbsoluteLink('NEXT_SESSION_PROMPT.md', path.join('docs', 'process', 'NEXT_SESSION_PROMPT.md'))}
- git preflight:
  ${toAbsoluteLink('GIT_PREFLIGHT.md', path.join('docs', 'process', 'GIT_PREFLIGHT.md'))}
- read first:
  - ${toAbsoluteLink('AGENTS.md', 'AGENTS.md')}
  - ${toAbsoluteLink('program.md', 'program.md')}
  - ${toAbsoluteLink('SESSION_BOOTSTRAP_PROMPT.md', path.join('docs', 'process', 'SESSION_BOOTSTRAP_PROMPT.md'))}
  - ${toAbsoluteLink('PLAN_VS_REALITY.md', path.join('docs', 'process', 'PLAN_VS_REALITY.md'))}
  - ${toAbsoluteLink(handoffName, handoffRelPath)}

${handoffBody}

## Protected Surface

Do not edit these during a bounded refactor run:

- \`program.md\`
- \`results.tsv\`
- \`baseline/**\`
- \`harness/**\`
- \`scripts/autoresearch/**\`
- \`docs/refactor/**\`
`;

  const nextSessionPromptContent = `# Next Session Prompt

Use this file and the active handoff as the source of truth for continuing work.
If an older copied prompt or parent-directory note disagrees, follow this file.

## Start Here

1. Read ${toAbsoluteLink('AGENTS.md', 'AGENTS.md')}, ${toAbsoluteLink('program.md', 'program.md')}, ${toAbsoluteLink('SESSION_BOOTSTRAP_PROMPT.md', path.join('docs', 'process', 'SESSION_BOOTSTRAP_PROMPT.md'))}, ${toAbsoluteLink('PLAN_VS_REALITY.md', path.join('docs', 'process', 'PLAN_VS_REALITY.md'))}, ${toAbsoluteLink('CURRENT_SLICE.md', path.join('docs', 'process', 'CURRENT_SLICE.md'))}, and ${toAbsoluteLink('GIT_PREFLIGHT.md', path.join('docs', 'process', 'GIT_PREFLIGHT.md'))}.
2. Run \`${startCommand}\` before editing; if the worktree is dirty, declare the intended writable scope and let the guard block package switches on top of unrelated diffs.
3. Continue only the current slice or next step recorded in the active handoff.

## Current Branch State

- branch: \`${branch}\`
- active handoff: ${toAbsoluteLink(handoffName, handoffRelPath)}
- authority: trust this file, ${toAbsoluteLink('CURRENT_SLICE.md', path.join('docs', 'process', 'CURRENT_SLICE.md'))}, and the active handoff over any copied session prompt outside \`docs/process/\`

## Current Slice

${currentSliceDetails}

## Next Step

${nextStep}

## Default Commands

- \`${startCommand}\`
- \`${refreshCommand}\`
- \`${closeCommand}\`
- \`${closeoutAssistCommand}\`
- \`${preCommitCommand}\`
`;

  const gitPreflightContent = `# Git Preflight

- refreshed at: \`${now}\`
- branch: \`${branch}\`
- active handoff: ${toAbsoluteLink(handoffName, handoffRelPath)}

## Working Tree

\`\`\`text
${statusShort}
\`\`\`

## Continue Safely

- keep one writable scope at a time
- if the active diff is not part of the next seam, commit it or discard it before switching work
- when bootstrapping a dirty worktree, run \`${startCommand}\` and let the
  scope guard fail fast if you are trying to switch packages on top of
  unrelated dirty files
- before choosing a commit split, run \`${closeoutAssistCommand}\` to get
  suggested change groups and non-destructive closeout options
- before committing on a refactor branch, run \`${preCommitCommand}\` or let
  the \`pre-commit\` hook enforce the same staged-slice checks automatically
- do not edit protected surfaces such as \`results.tsv\`, \`harness/**\`, or \`docs/refactor/**\`
- when \`harness/run-config.json\` does not match the active package lane, use touched-package build/tests plus root build as the default floor and record skipped harness checks with rationale in the handoff
- refresh the bootstrap docs after handoff updates with \`${refreshCommand}\`
`;

  const generatedFiles = [
    {
      relativePath: path.join('docs', 'process', 'CURRENT_SLICE.md'),
      content: `${currentSliceContent.trim()}\n`,
    },
    {
      relativePath: path.join('docs', 'process', 'NEXT_SESSION_PROMPT.md'),
      content: `${nextSessionPromptContent.trim()}\n`,
    },
    {
      relativePath: path.join('docs', 'process', 'GIT_PREFLIGHT.md'),
      content: `${gitPreflightContent.trim()}\n`,
    },
  ];

  if (checkMode) {
    const staleFiles = [];

    for (const generatedFile of generatedFiles) {
      const absolutePath = path.join(repoRoot, generatedFile.relativePath);
      try {
        const existingContent = await readFile(absolutePath, 'utf8');
        if (
          normalizeGeneratedContentForCheck(existingContent) !==
          normalizeGeneratedContentForCheck(generatedFile.content)
        ) {
          staleFiles.push(generatedFile.relativePath);
        }
      } catch (error) {
        if (
          error instanceof Error &&
          'code' in error &&
          error.code === 'ENOENT'
        ) {
          staleFiles.push(generatedFile.relativePath);
          continue;
        }
        throw error;
      }
    }

    if (staleFiles.length > 0) {
      throw new Error(
        [
          'Generated bootstrap docs are stale.',
          ...staleFiles.map((filePath) => `- ${filePath}`),
          `Run: npm run docs:current-slice -- --handoff ${handoffRelPath}`,
        ].join('\n'),
      );
    }

    process.stdout.write(
      `Verified CURRENT_SLICE.md, NEXT_SESSION_PROMPT.md, and GIT_PREFLIGHT.md are up to date from ${handoffRelPath}.\n`,
    );
    return;
  }

  for (const generatedFile of generatedFiles) {
    await writeFile(
      path.join(repoRoot, generatedFile.relativePath),
      generatedFile.content,
    );
  }

  process.stdout.write(
    `Refreshed CURRENT_SLICE.md, NEXT_SESSION_PROMPT.md, and GIT_PREFLIGHT.md from ${handoffRelPath}.\n`,
  );
}

main().catch((error) => {
  process.stderr.write(
    `${error instanceof Error ? error.message : String(error)}\n`,
  );
  process.exitCode = 1;
});
