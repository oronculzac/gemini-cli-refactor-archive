/**
 * @license
 * Copyright 2026 Google LLC
 * SPDX-License-Identifier: Apache-2.0
 */

import { readFile } from 'node:fs/promises';
import path from 'node:path';
import process from 'node:process';
import { pathToFileURL } from 'node:url';
import {
  extractSection,
  findLatestHandoff,
  getArgValue,
  getDirtyStatusEntries,
  getStagedStatusEntries,
  git,
  normalizeRelativePath,
  repoRoot,
} from './workflow.js';
import {
  ACTIVE_SLICE_SCOPE_STATE_REL_PATH,
  scopeMatches,
  updateCurrentSlice,
} from './update-current-slice.js';

const IGNORED_PATH_PREFIXES = ['.codex', '.codex/'];

function isIgnoredPath(filePath) {
  return IGNORED_PATH_PREFIXES.some(
    (prefix) => filePath === prefix || filePath.startsWith(prefix),
  );
}

function extractLinkedRepoPaths(section) {
  const matches = section.matchAll(/\((\/[^):]+)(?::\d+)?\)/g);
  return [
    ...new Set(
      [...matches]
        .map((match) => normalizeRelativePath(match[1]))
        .filter((value) => value !== undefined),
    ),
  ];
}

function classifyFile(filePath) {
  if (filePath.startsWith('.artifacts/autoresearch/')) {
    return {
      id: 'autoresearch-artifacts',
      label: 'Draft Architecture Artifacts',
      reason:
        'Generated advisory architecture reports under `.artifacts/autoresearch/**`.',
      commitMessage: 'chore(autoresearch): refresh draft architecture reports',
    };
  }

  if (
    filePath === 'README.refactorflow.md' ||
    filePath === 'WORKFLOW.md' ||
    filePath === 'package.json' ||
    filePath.startsWith('workflow/') ||
    filePath.startsWith('docs/process/') ||
    filePath.startsWith('scripts/lib/') ||
    filePath.startsWith('scripts/node/') ||
    filePath === 'scripts/install-workflow-kit' ||
    filePath === 'scripts/refactorflow-check.js' ||
    filePath === 'scripts/refactorflow-compare.js' ||
    filePath === 'scripts/rerank-circular.js' ||
    filePath === 'scripts/workflow' ||
    filePath === 'scripts/workflow.js' ||
    filePath === 'scripts/update-current-slice.js' ||
    filePath === 'scripts/closeout-assist.js' ||
    filePath === 'scripts/close-slice.js' ||
    filePath === 'scripts/pre-commit-slice.js' ||
    filePath === 'scripts/pre-commit.js' ||
    filePath.startsWith('scripts/tests/')
  ) {
    return {
      id: 'process-workflow',
      label: 'Process Workflow',
      reason:
        'Session bootstrap, handoff, and closeout workflow support files.',
      commitMessage: 'docs(process): tighten bootstrap and closeout workflow',
    };
  }

  if (filePath.startsWith('packages/')) {
    const [, packageName] = filePath.split('/');
    return classifyPackageGroup(packageName);
  }

  const topLevel = filePath.split('/')[0];
  return {
    id: `misc:${topLevel}`,
    label: `Misc: ${topLevel}`,
    reason: `Top-level repo changes under \`${topLevel}\`.`,
    commitMessage: `chore(${topLevel}): checkpoint current slice`,
  };
}

function classifyPackageGroup(packageName) {
  if (packageName === 'a2a-server') {
    return {
      id: 'package:a2a-server',
      label: 'Package: a2a-server',
      reason:
        'Test-only helper localization and deep-import cleanup in `packages/a2a-server/**`.',
      commitMessage: 'test(a2a-server): localize test-only core helpers',
    };
  }

  if (packageName === 'cli') {
    return {
      id: 'package:cli',
      label: 'Package: cli',
      reason:
        'Low-risk deep-import reduction and test-local helper cleanup in `packages/cli/**`.',
      commitMessage: 'refactor(cli): remove low-risk core deep imports',
    };
  }

  if (packageName === 'vscode-ide-companion') {
    return {
      id: 'package:vscode-ide-companion',
      label: 'Package: vscode-ide-companion',
      reason: 'Public-export swap opportunity for IDE-related core imports.',
      commitMessage:
        'refactor(vscode-ide-companion): use public core ide exports',
    };
  }

  return {
    id: `package:${packageName}`,
    label: `Package: ${packageName}`,
    reason: `Changes grouped by package under \`packages/${packageName}/**\`.`,
    commitMessage: `refactor(${packageName}): checkpoint current slice`,
  };
}

function groupEntries(entries) {
  const groups = new Map();

  for (const entry of entries) {
    if (isIgnoredPath(entry.path)) {
      continue;
    }

    const groupInfo = classifyFile(entry.path);
    if (!groups.has(groupInfo.id)) {
      groups.set(groupInfo.id, {
        ...groupInfo,
        paths: [],
        statuses: new Set(),
      });
    }

    const group = groups.get(groupInfo.id);
    group.paths.push(entry.path);
    group.statuses.add(entry.code);
  }

  return [...groups.values()].map((group) => ({
    ...group,
    paths: [...new Set(group.paths)].sort(),
    statuses: [...group.statuses].sort(),
  }));
}

async function readAutoresearchStatus() {
  const architectureScorePath = path.join(
    repoRoot,
    '.artifacts',
    'autoresearch',
    'architecture-score.json',
  );
  const layerBoundariesPath = path.join(
    repoRoot,
    '.artifacts',
    'autoresearch',
    'layer-boundaries.json',
  );

  try {
    const [architectureScoreContent, layerBoundariesContent] =
      await Promise.all([
        readFile(architectureScorePath, 'utf8'),
        readFile(layerBoundariesPath, 'utf8'),
      ]);
    const architectureScore = JSON.parse(architectureScoreContent);
    const layerBoundaries = JSON.parse(layerBoundariesContent);
    return {
      architectureScore: {
        verdict: architectureScore.summary?.verdict ?? 'unknown',
        baselineStale: Boolean(architectureScore.summary?.baselineStale),
        score: architectureScore.summary?.score ?? null,
        caveats: Array.isArray(architectureScore.caveats)
          ? architectureScore.caveats
          : [],
        deepImportsCurrent:
          architectureScore.metrics?.deepImports?.current ?? null,
        deepImportsBaseline:
          architectureScore.metrics?.deepImports?.baseline ?? null,
      },
      layerBoundaries: {
        zoneCoveragePct: layerBoundaries.summary?.zoneCoveragePct ?? null,
        newViolations: layerBoundaries.summary?.newViolations ?? null,
        baselineViolations: layerBoundaries.summary?.baselineViolations ?? null,
        allowlistedViolations:
          layerBoundaries.summary?.allowlistedViolations ?? null,
      },
    };
  } catch {
    return undefined;
  }
}

function includesAutoresearchArtifacts(groups) {
  return groups.some((group) => group.id === 'autoresearch-artifacts');
}

function inferActiveGroups(groups, currentSliceSection) {
  const linkedPaths = extractLinkedRepoPaths(currentSliceSection);

  return groups
    .filter((group) =>
      linkedPaths.some((linkedPath) =>
        group.paths.some(
          (groupPath) =>
            groupPath === linkedPath ||
            groupPath.startsWith(`${linkedPath}/`) ||
            linkedPath.startsWith(`${groupPath}/`) ||
            samePackageScope(groupPath, linkedPath),
        ),
      ),
    )
    .map((group) => group.id);
}

function samePackageScope(left, right) {
  if (!left.startsWith('packages/') || !right.startsWith('packages/')) {
    return false;
  }

  const leftSegments = left.split('/');
  const rightSegments = right.split('/');
  return leftSegments[1] === rightSegments[1];
}

function formatPaths(paths) {
  return paths.map((filePath) => `    - ${filePath}`).join('\n');
}

export function normalizeSourceMode(sourceMode, statusEntries, groups) {
  if (sourceMode !== 'dirty' || statusEntries.length > 0 || groups.length > 0) {
    return sourceMode;
  }
  return 'clean';
}

function formatGitAddCommand(paths) {
  return `git add -- ${paths.join(' ')}`;
}

function formatPreCommitCommand(handoffRelPath) {
  return `npm run docs:pre-commit-slice -- --handoff ${handoffRelPath}`;
}

function buildSplitOption(groups, handoffRelPath) {
  const lines = ['A. Split by concern'];

  groups.forEach((group, index) => {
    lines.push(`   ${index + 1}. ${group.label}`);
    lines.push(`      ${formatGitAddCommand(group.paths)}`);
    lines.push(`      ${formatPreCommitCommand(handoffRelPath)}`);
    lines.push(`      git commit -m "${group.commitMessage}"`);
  });

  return lines.join('\n');
}

function isProductGroup(group) {
  return group.id.startsWith('package:');
}

export function collectProductScopeDrift(groups, scopeState, handoffRelPath) {
  const productPaths = groups
    .filter(isProductGroup)
    .flatMap((group) => group.paths)
    .sort();

  if (productPaths.length === 0) {
    return {
      outOfScopePaths: [],
      scopeStateStatus: 'not-needed',
    };
  }

  if (!scopeState) {
    return {
      outOfScopePaths: productPaths,
      scopeStateStatus: 'missing',
    };
  }

  if (scopeState.handoffRelPath !== handoffRelPath) {
    return {
      outOfScopePaths: productPaths,
      scopeStateStatus: 'handoff-mismatch',
    };
  }

  return {
    outOfScopePaths: productPaths.filter(
      (filePath) =>
        !scopeState.scopes.some((scope) => scopeMatches(filePath, scope)),
    ),
    scopeStateStatus: 'matched',
  };
}

async function readActiveSliceScopeState() {
  try {
    const content = await readFile(
      path.join(repoRoot, ACTIVE_SLICE_SCOPE_STATE_REL_PATH),
      'utf8',
    );
    const parsed = JSON.parse(content);
    if (!Array.isArray(parsed?.scopes)) {
      return undefined;
    }
    return {
      handoffRelPath: parsed.handoffRelPath,
      scopes: parsed.scopes,
    };
  } catch (error) {
    if (error instanceof Error && 'code' in error && error.code === 'ENOENT') {
      return undefined;
    }
    throw error;
  }
}

function buildActiveOnlyOption(groups, activeGroupIds, handoffRelPath) {
  if (activeGroupIds.length === 0 || activeGroupIds.length === groups.length) {
    return '';
  }

  const activeGroups = groups.filter((group) =>
    activeGroupIds.includes(group.id),
  );
  const deferredGroups = groups.filter(
    (group) => !activeGroupIds.includes(group.id),
  );

  const lines = [
    'B. Commit only the active slice group(s), leave sidecars dirty',
  ];
  activeGroups.forEach((group, index) => {
    lines.push(`   ${index + 1}. ${group.label}`);
    lines.push(`      ${formatGitAddCommand(group.paths)}`);
    lines.push(`      ${formatPreCommitCommand(handoffRelPath)}`);
    lines.push(`      git commit -m "${group.commitMessage}"`);
  });
  lines.push('   Leave dirty for later:');
  deferredGroups.forEach((group) => {
    lines.push(`    - ${group.label}`);
  });

  return lines.join('\n');
}

function buildStopOption() {
  return [
    'C. Stop without committing',
    '   - keep the handoff accurate',
    '   - run `npm run docs:current-slice -- --handoff <path>` after any handoff edits',
    '   - carry the dirty tree intentionally into the next session',
  ].join('\n');
}

function summarizeIgnored(entries) {
  const ignored = entries
    .map((entry) => entry.path)
    .filter((filePath) => isIgnoredPath(filePath));
  return [...new Set(ignored)].sort();
}

function isDirectRun() {
  return (
    process.argv[1] &&
    import.meta.url === pathToFileURL(path.resolve(process.argv[1])).href
  );
}

export async function buildCloseoutAssistPayload({
  handoffRelPath,
  sourceMode = 'dirty',
  refreshDocs = false,
} = {}) {
  const resolvedHandoffRelPath = handoffRelPath ?? (await findLatestHandoff());
  if (refreshDocs) {
    await updateCurrentSlice(
      [
        'node',
        path.join('scripts', 'update-current-slice.js'),
        '--handoff',
        resolvedHandoffRelPath,
      ],
      { quiet: true },
    );
  }

  const handoffAbsPath = path.join(repoRoot, resolvedHandoffRelPath);
  const handoffContent = await readFile(handoffAbsPath, 'utf8');

  const branch = git(['branch', '--show-current']);
  const head = git(['rev-parse', '--short', 'HEAD']);
  const statusEntries =
    sourceMode === 'staged'
      ? getStagedStatusEntries()
      : getDirtyStatusEntries();
  const groups = groupEntries(statusEntries);
  const showAutoresearchStatus = includesAutoresearchArtifacts(groups);
  const currentSliceSection = extractSection(handoffContent, 'Current Slice');
  const nextStepSection = extractSection(handoffContent, 'Next Step');
  const activeGroupIds = inferActiveGroups(groups, currentSliceSection);
  const ignoredPaths = summarizeIgnored(statusEntries);
  const scopeState = await readActiveSliceScopeState();
  const productScopeDrift = collectProductScopeDrift(
    groups,
    scopeState,
    resolvedHandoffRelPath,
  );
  const autoresearchStatus = showAutoresearchStatus
    ? await readAutoresearchStatus()
    : undefined;

  return {
    branch,
    head,
    handoffRelPath: resolvedHandoffRelPath,
    sourceMode: normalizeSourceMode(sourceMode, statusEntries, groups),
    currentSliceSection,
    nextStepSection,
    activeGroupIds,
    ignoredPaths,
    productScopeDrift,
    autoresearchStatus,
    groups,
  };
}

export async function runCloseoutAssist(argv = process.argv) {
  const jsonMode = argv.includes('--json');
  const stagedMode = argv.includes('--staged');
  const dirtyMode = argv.includes('--dirty');

  if (stagedMode && dirtyMode) {
    throw new Error('Use only one of `--staged` or `--dirty`.');
  }

  const handoffRelPath =
    getArgValue(argv, '--handoff') ?? (await findLatestHandoff());
  const sourceMode = stagedMode ? 'staged' : 'dirty';
  const payload = await buildCloseoutAssistPayload({
    handoffRelPath,
    sourceMode,
    refreshDocs: argv.includes('--refresh-docs'),
  });
  const {
    branch,
    head,
    sourceMode: resolvedSourceMode,
    currentSliceSection,
    nextStepSection,
    activeGroupIds,
    ignoredPaths,
    productScopeDrift,
    autoresearchStatus,
    groups,
  } = payload;

  if (jsonMode) {
    process.stdout.write(`${JSON.stringify(payload, null, 2)}\n`);
    return;
  }

  const lines = [
    'Closeout Assistant',
    '',
    `Branch: ${branch}`,
    `HEAD: ${head}`,
    `Active handoff: ${handoffRelPath}`,
    `Source: ${resolvedSourceMode}`,
    '',
    'Current slice summary:',
    currentSliceSection
      ? currentSliceSection
          .split('\n')
          .map((line) => `  ${line}`)
          .join('\n')
      : '  (missing "## Current Slice" section)',
    '',
    `Dirty groups: ${groups.length}`,
    `Ignored paths: ${ignoredPaths.length > 0 ? ignoredPaths.join(', ') : 'none'}`,
  ];

  if (groups.length === 0) {
    lines.push(
      '',
      'No actionable dirty files found.',
      '',
      'No git actions were taken.',
    );
    process.stdout.write(`${lines.join('\n')}\n`);
    return;
  }

  if (activeGroupIds.length > 0) {
    const activeLabels = groups
      .filter((group) => activeGroupIds.includes(group.id))
      .map((group) => group.label);
    lines.push(`Active group candidates: ${activeLabels.join(', ')}`);
  } else {
    lines.push('Active group candidates: none inferred from the handoff');
  }

  if (productScopeDrift.outOfScopePaths.length > 0) {
    lines.push(
      '',
      'Scope drift warning:',
      `  - active scope state: ${productScopeDrift.scopeStateStatus}`,
      '  - product files outside the declared writable scope:',
      ...productScopeDrift.outOfScopePaths.map(
        (filePath) => `    - ${filePath}`,
      ),
      '  - do not commit these files against the current handoff; remove/defer them or start a new handoff after resolving the dirty tree.',
    );
  }

  if (autoresearchStatus) {
    const deepImportSummary =
      autoresearchStatus.architectureScore.deepImportsCurrent !== null &&
      autoresearchStatus.architectureScore.deepImportsBaseline !== null
        ? `${autoresearchStatus.architectureScore.deepImportsCurrent} current vs ${autoresearchStatus.architectureScore.deepImportsBaseline} baseline`
        : 'unknown';
    const layerCoverageSummary =
      autoresearchStatus.layerBoundaries.zoneCoveragePct !== null
        ? `${autoresearchStatus.layerBoundaries.zoneCoveragePct}% coverage`
        : 'unknown coverage';
    lines.push(
      '',
      'Draft architecture advisory:',
      `  - score verdict: ${autoresearchStatus.architectureScore.verdict}`,
      `  - score baseline stale: ${autoresearchStatus.architectureScore.baselineStale ? 'yes' : 'no'}`,
      `  - deep imports: ${deepImportSummary}`,
      `  - layer boundaries: ${layerCoverageSummary}, ${autoresearchStatus.layerBoundaries.newViolations ?? 'unknown'} new, ${autoresearchStatus.layerBoundaries.baselineViolations ?? 'unknown'} baseline, ${autoresearchStatus.layerBoundaries.allowlistedViolations ?? 'unknown'} allowlisted`,
    );

    if (
      autoresearchStatus.architectureScore.baselineStale &&
      autoresearchStatus.architectureScore.caveats.length > 0
    ) {
      lines.push('  - caveat:');
      autoresearchStatus.architectureScore.caveats.forEach((caveat) => {
        lines.push(`    - ${caveat}`);
      });
    }

    lines.push(
      `  - interpretation: ${
        autoresearchStatus.architectureScore.baselineStale
          ? 'score delta is advisory only; do not use it as slice success evidence until the baseline is refreshed intentionally.'
          : 'score delta is usable as advisory trend data, but still secondary to the slice-specific validation.'
      }`,
    );
  }

  lines.push('', 'Suggested change groups:');
  groups.forEach((group, index) => {
    lines.push(
      `${index + 1}. ${group.label} (${group.paths.length} file${group.paths.length === 1 ? '' : 's'})`,
    );
    lines.push(`   Reason: ${group.reason}`);
    if (
      group.paths.some((filePath) =>
        productScopeDrift.outOfScopePaths.includes(filePath),
      )
    ) {
      lines.push('   Commit safety: blocked by active writable scope');
    } else {
      lines.push(`   Suggested commit: ${group.commitMessage}`);
    }
    lines.push(`   Status codes: ${group.statuses.join(', ')}`);
    lines.push('   Files:');
    lines.push(formatPaths(group.paths));
  });

  lines.push(
    '',
    `Pre-commit reminder: after staging one suggested group, run \`${formatPreCommitCommand(
      handoffRelPath,
    )}\` before \`git commit\`. The \`pre-commit\` hook enforces the same check on \`codex/refactor/*\` branches.`,
    '',
    'Suggested closeout options:',
  );

  if (productScopeDrift.outOfScopePaths.length > 0) {
    lines.push(
      'A. Resolve scope drift before commit',
      '   - do not stage the out-of-scope product files for this handoff',
      '   - remove or intentionally carry them dirty until a correctly scoped handoff is active',
      `   - rerun \`${formatPreCommitCommand(handoffRelPath)}\` before any commit`,
    );
  } else {
    lines.push(buildSplitOption(groups, handoffRelPath));
  }

  const activeOnlyOption = buildActiveOnlyOption(
    groups,
    activeGroupIds,
    handoffRelPath,
  );
  if (activeOnlyOption) {
    lines.push('', activeOnlyOption);
  }

  lines.push('', buildStopOption());

  if (nextStepSection) {
    lines.push(
      '',
      'Recorded next step:',
      nextStepSection
        .split('\n')
        .map((line) => `  ${line}`)
        .join('\n'),
    );
  }

  lines.push('', 'No git actions were taken.');
  process.stdout.write(`${lines.join('\n')}\n`);
}

if (isDirectRun()) {
  runCloseoutAssist().catch((error) => {
    process.stderr.write(
      `${error instanceof Error ? error.message : String(error)}\n`,
    );
    process.exitCode = 1;
  });
}
