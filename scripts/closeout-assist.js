/**
 * @license
 * Copyright 2026 Google LLC
 * SPDX-License-Identifier: Apache-2.0
 */

import { execFileSync } from 'node:child_process';
import { readdir, readFile } from 'node:fs/promises';
import path from 'node:path';
import process from 'node:process';

const repoRoot = process.cwd();
const docsProcessDir = path.join(repoRoot, 'docs', 'process');
const IGNORED_PATH_PREFIXES = ['.codex', '.codex/'];
const jsonMode = process.argv.includes('--json');
const stagedMode = process.argv.includes('--staged');
const dirtyMode = process.argv.includes('--dirty');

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

function getDirtyStatusEntries() {
  const status = gitRaw(['status', '--porcelain=v1', '--untracked-files=all']);
  if (!status.trim()) {
    return [];
  }

  return status
    .split('\n')
    .filter(Boolean)
    .map((line) => ({
      code: line.slice(0, 2),
      path: parseDirtyFile(line).split(path.sep).join('/'),
    }));
}

function parseNameStatusPath(parts) {
  if (parts.length === 0) {
    return '';
  }

  const nextPath = parts.length >= 2 ? parts.at(-1) : parts[0];
  return nextPath ? nextPath.split(path.sep).join('/') : '';
}

function getStagedStatusEntries() {
  const status = gitRaw([
    'diff',
    '--cached',
    '--name-status',
    '--find-renames',
  ]);
  if (!status.trim()) {
    return [];
  }

  return status
    .split('\n')
    .filter(Boolean)
    .map((line) => {
      const parts = line.split('\t');
      const code = parts[0] ?? '';
      const filePath = parseNameStatusPath(parts.slice(1));
      return {
        code,
        path: filePath,
      };
    })
    .filter((entry) => entry.path);
}

function isIgnoredPath(filePath) {
  return IGNORED_PATH_PREFIXES.some(
    (prefix) => filePath === prefix || filePath.startsWith(prefix),
  );
}

function normalizeRelativePath(relativePath) {
  const absolutePath = path.resolve(repoRoot, relativePath);
  const normalized = path.relative(repoRoot, absolutePath);
  if (
    normalized.startsWith('..') ||
    path.isAbsolute(normalized) ||
    normalized === ''
  ) {
    return undefined;
  }
  return normalized.split(path.sep).join('/');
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
    filePath === 'package.json' ||
    filePath.startsWith('docs/process/') ||
    filePath === 'scripts/update-current-slice.js' ||
    filePath === 'scripts/closeout-assist.js' ||
    filePath === 'scripts/close-slice.js' ||
    filePath === 'scripts/pre-commit-slice.js' ||
    filePath === 'scripts/pre-commit.js'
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

async function main() {
  if (stagedMode && dirtyMode) {
    throw new Error('Use only one of `--staged` or `--dirty`.');
  }

  const handoffRelPath =
    getArgValue('--handoff') ?? (await findLatestHandoff());
  const handoffAbsPath = path.join(repoRoot, handoffRelPath);
  const handoffContent = await readFile(handoffAbsPath, 'utf8');

  const branch = git(['branch', '--show-current']);
  const head = git(['rev-parse', '--short', 'HEAD']);
  const sourceMode = stagedMode ? 'staged' : 'dirty';
  const statusEntries = stagedMode
    ? getStagedStatusEntries()
    : getDirtyStatusEntries();
  const groups = groupEntries(statusEntries);
  const showAutoresearchStatus = includesAutoresearchArtifacts(groups);
  const currentSliceSection = extractSection(handoffContent, 'Current Slice');
  const nextStepSection = extractSection(handoffContent, 'Next Step');
  const activeGroupIds = inferActiveGroups(groups, currentSliceSection);
  const ignoredPaths = summarizeIgnored(statusEntries);
  const autoresearchStatus = showAutoresearchStatus
    ? await readAutoresearchStatus()
    : undefined;

  if (jsonMode) {
    process.stdout.write(
      `${JSON.stringify(
        {
          branch,
          head,
          handoffRelPath,
          sourceMode,
          currentSliceSection,
          nextStepSection,
          activeGroupIds,
          ignoredPaths,
          autoresearchStatus,
          groups,
        },
        null,
        2,
      )}\n`,
    );
    return;
  }

  const lines = [
    'Closeout Assistant',
    '',
    `Branch: ${branch}`,
    `HEAD: ${head}`,
    `Active handoff: ${handoffRelPath}`,
    `Source: ${sourceMode}`,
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
    lines.push(`   Suggested commit: ${group.commitMessage}`);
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
    buildSplitOption(groups, handoffRelPath),
  );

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

main().catch((error) => {
  process.stderr.write(
    `${error instanceof Error ? error.message : String(error)}\n`,
  );
  process.exitCode = 1;
});
