/**
 * @license
 * Copyright 2026 Google LLC
 * SPDX-License-Identifier: Apache-2.0
 */

import { readFile, writeFile } from 'node:fs/promises';
import path from 'node:path';
import process from 'node:process';
import { pathToFileURL } from 'node:url';
import { format, resolveConfig } from 'prettier';
import {
  extractSection,
  findLatestHandoff,
  getArgValue,
  getArgValues,
  git,
  gitRaw,
  normalizeScopePath,
  repoRoot,
  toAbsoluteLink,
} from './workflow.js';

const baselineBranch = 'codex/baseline-upstream';
const lifecycleEvent = process.env['npm_lifecycle_event'] ?? '';
const IGNORED_DIRTY_PATH_PREFIXES = ['.codex', '.codex/'];
const ALWAYS_ALLOWED_DIRTY_PATH_PREFIXES = ['docs/process/', '.artifacts/'];
const PROTECTED_SURFACE_EXACT_PATHS = ['program.md', 'results.tsv'];
const PROTECTED_SURFACE_PREFIXES = [
  'baseline/',
  'harness/',
  'scripts/autoresearch/',
  'docs/refactor/',
];
export const ACTIVE_SLICE_SCOPE_STATE_REL_PATH = path.join(
  'docs',
  'process',
  'ACTIVE_SLICE_SCOPE.json',
);
const ACTIVE_SLICE_SCOPE_SCHEMA_VERSION = 1;
export const GIT_PREFLIGHT_WORKTREE_NOTE =
  'Exact working tree output is intentionally omitted from generated docs; run `git status --short --branch` locally before editing or committing.';
export const POST_COMMIT_CLEAN_WORKTREE_NOTE =
  'If `git status --short --branch` is clean and `## Next Step` begins with committing the active slice, treat that commit instruction as already satisfied; do not rerun `docs:start-slice` or recommit stale files, and continue with the post-commit clause such as reranking the next candidate.';
const GENERATED_DOC_LINE_LIMITS = new Map([
  [path.join('docs', 'process', 'CURRENT_SLICE.md'), 400],
  [path.join('docs', 'process', 'NEXT_SESSION_PROMPT.md'), 180],
]);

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

export function scopeMatches(file, scope) {
  return scope === '.' || file === scope || file.startsWith(`${scope}/`);
}

export function isProtectedSurfacePath(filePath) {
  const normalizedPath = normalizeScopePath(filePath);
  return (
    PROTECTED_SURFACE_EXACT_PATHS.includes(normalizedPath) ||
    PROTECTED_SURFACE_PREFIXES.some((prefix) =>
      normalizedPath.startsWith(prefix),
    )
  );
}

export function scopeTouchesProtectedSurface(scope) {
  const normalizedScope = normalizeScopePath(scope);
  if (normalizedScope === '.') {
    return true;
  }
  return (
    PROTECTED_SURFACE_EXACT_PATHS.some((protectedPath) =>
      scopeMatches(protectedPath, normalizedScope),
    ) ||
    PROTECTED_SURFACE_PREFIXES.some(
      (prefix) =>
        normalizedScope === prefix.slice(0, -1) ||
        normalizedScope.startsWith(prefix) ||
        prefix.startsWith(`${normalizedScope}/`),
    )
  );
}

export function collectProtectedScopeProblems(scopes) {
  return scopes.filter(scopeTouchesProtectedSurface).sort();
}

export function getDeclaredStartSliceScopes(argv) {
  return [
    ...new Set(
      getArgValues(argv, '--scope')
        .flatMap((value) => value.split(','))
        .map((value) => value.trim())
        .filter(Boolean)
        .map(normalizeScopePath),
    ),
  ].sort();
}

export function collectOutOfScopeFiles(files, scopes, allowedSidecarPrefixes) {
  return files
    .filter(
      (file) =>
        !allowedSidecarPrefixes.some((prefix) => file.startsWith(prefix)) &&
        !scopes.some((scope) => scopeMatches(file, scope)),
    )
    .sort();
}

export function createActiveSliceScopeState(handoffRelPath, scopes) {
  return {
    schemaVersion: ACTIVE_SLICE_SCOPE_SCHEMA_VERSION,
    handoffRelPath,
    scopes: [...new Set(scopes)].sort(),
  };
}

async function readActiveSliceScopeState(handoffRelPath) {
  try {
    const content = await readFile(
      path.join(repoRoot, ACTIVE_SLICE_SCOPE_STATE_REL_PATH),
      'utf8',
    );
    const parsed = JSON.parse(content);
    if (
      parsed?.schemaVersion !== ACTIVE_SLICE_SCOPE_SCHEMA_VERSION ||
      parsed?.handoffRelPath !== handoffRelPath ||
      !Array.isArray(parsed?.scopes)
    ) {
      return undefined;
    }
    return createActiveSliceScopeState(handoffRelPath, parsed.scopes);
  } catch (error) {
    if (error instanceof Error && 'code' in error && error.code === 'ENOENT') {
      return undefined;
    }
    throw error;
  }
}

async function writeActiveSliceScopeState(scopeState) {
  await writeFile(
    path.join(repoRoot, ACTIVE_SLICE_SCOPE_STATE_REL_PATH),
    `${JSON.stringify(scopeState, null, 2)}\n`,
  );
}

function formatScopeBullets(scopes) {
  return scopes.length > 0
    ? scopes.map((scope) => `  - \`${scope}\``).join('\n')
    : '  - `(not recorded; run docs:start-slice with --scope before editing)`';
}

function formatStartCommand(handoffRelPath, scopes) {
  if (scopes.length === 0) {
    return `npm run docs:start-slice -- --handoff ${handoffRelPath} --scope <relative-path>`;
  }
  const scopeArgs = scopes.map((scope) => `--scope ${scope}`).join(' ');
  return `npm run docs:start-slice -- --handoff ${handoffRelPath} ${scopeArgs}`;
}

export function formatOptionalHandoffSection(title, content) {
  return content ? `\n## ${title}\n\n${content}\n` : '';
}

function enforceStartSliceScopeGuard(handoffRelPath, argv) {
  if (lifecycleEvent !== 'docs:start-slice') {
    return [];
  }

  const declaredScopes = getDeclaredStartSliceScopes(argv);
  if (declaredScopes.length === 0) {
    throw new Error(
      [
        'docs:start-slice requires at least one `--scope <relative-path>`.',
        `Handoff: ${handoffRelPath}`,
        'Declare every intended writable source/test/helper path before editing.',
      ].join('\n'),
    );
  }

  const protectedScopes = collectProtectedScopeProblems(declaredScopes);
  if (protectedScopes.length > 0) {
    throw new Error(
      [
        'docs:start-slice preflight failed: protected refactor/evaluation surfaces cannot be declared writable.',
        ...protectedScopes.map((scope) => `- ${scope}`),
        'Protected surfaces: program.md, results.tsv, baseline/**, harness/**, scripts/autoresearch/**, docs/refactor/**.',
        'Choose a product/process scope outside the protected evaluation surface.',
      ].join('\n'),
    );
  }

  const dirtyFiles = getDirtyFiles();
  if (dirtyFiles.length === 0) {
    return declaredScopes;
  }

  const outsideScope = collectOutOfScopeFiles(
    dirtyFiles,
    declaredScopes,
    ALWAYS_ALLOWED_DIRTY_PATH_PREFIXES,
  );

  if (outsideScope.length === 0) {
    return declaredScopes;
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

export function normalizeGeneratedContentForCheck(content) {
  return content
    .replace(/^- refreshed at: `[^`]+`$/gm, '- refreshed at: `<generated>`')
    .replace(
      /## Working Tree\n\n```text\n[\s\S]*?\n```\n\n## Continue Safely/m,
      `## Working Tree\n\n${GIT_PREFLIGHT_WORKTREE_NOTE}\n\n## Continue Safely`,
    );
}

export function shouldWriteGeneratedContent(existingContent, generatedContent) {
  return (
    normalizeGeneratedContentForCheck(existingContent) !==
    normalizeGeneratedContentForCheck(generatedContent)
  );
}

function countLines(content) {
  return content.split('\n').length;
}

function enforceGeneratedDocLineLimits(generatedFiles) {
  const violations = generatedFiles
    .map((generatedFile) => {
      const limit = GENERATED_DOC_LINE_LIMITS.get(generatedFile.relativePath);
      if (!limit) {
        return undefined;
      }
      const lines = countLines(generatedFile.content);
      return lines > limit
        ? `${generatedFile.relativePath}: ${lines} lines exceeds ${limit}`
        : undefined;
    })
    .filter(Boolean);

  if (violations.length > 0) {
    throw new Error(
      [
        'Generated process docs exceed the bootstrap size budget.',
        ...violations.map((violation) => `- ${violation}`),
        'Compact the active handoff before regenerating docs.',
      ].join('\n'),
    );
  }
}

async function formatGeneratedMarkdown(content, relativePath) {
  const filepath = path.join(repoRoot, relativePath);
  const options = (await resolveConfig(filepath)) ?? {};
  return format(`${content.trim()}\n`, {
    ...options,
    filepath,
    parser: 'markdown',
  });
}

function isDirectRun() {
  return (
    process.argv[1] &&
    import.meta.url === pathToFileURL(path.resolve(process.argv[1])).href
  );
}

export async function updateCurrentSlice(argv = process.argv, options = {}) {
  const { quiet = false } = options;
  const checkMode = argv.includes('--check');
  const handoffRelPath =
    getArgValue(argv, '--handoff') ?? (await findLatestHandoff());
  const declaredScopes = enforceStartSliceScopeGuard(handoffRelPath, argv);
  const handoffAbsPath = path.join(repoRoot, handoffRelPath);
  const handoffName = path.basename(handoffRelPath);
  const handoffContent = await readFile(handoffAbsPath, 'utf8');
  const currentSliceDetails = extractSection(handoffContent, 'Current Slice');
  const openIssues = extractSection(handoffContent, 'Open Issues');
  const nextStep = extractSection(handoffContent, 'Next Step');

  if (!currentSliceDetails) {
    throw new Error(
      `Expected ${handoffRelPath} to contain a "## Current Slice" section.`,
    );
  }
  if (!nextStep) {
    throw new Error(
      `Expected ${handoffRelPath} to contain a "## Next Step" section.`,
    );
  }

  const now = new Date().toISOString();
  const branch = git(['branch', '--show-current']);
  const activeSliceScopeState =
    lifecycleEvent === 'docs:start-slice'
      ? createActiveSliceScopeState(handoffRelPath, declaredScopes)
      : await readActiveSliceScopeState(handoffRelPath);
  const activeScopes = activeSliceScopeState?.scopes ?? [];

  const startCommand = formatStartCommand(handoffRelPath, activeScopes);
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
- declared scope state:
  ${toAbsoluteLink('ACTIVE_SLICE_SCOPE.json', ACTIVE_SLICE_SCOPE_STATE_REL_PATH)}
- declared writable scopes:
${formatScopeBullets(activeScopes)}
- bootstrap command: \`${startCommand}\`
- refresh command: \`${refreshCommand}\`
- closeout command: \`${closeCommand}\`
- closeout assistant: \`${closeoutAssistCommand}\`
- pre-commit guard: \`${preCommitCommand}\`
- start-slice guard:
  \`docs:start-slice\` requires one or more \`--scope\` paths, records them in
  \`${ACTIVE_SLICE_SCOPE_STATE_REL_PATH}\`, and fails if dirty files outside
  those scopes exist; \`docs/process/**\` and \`.artifacts/**\` are treated as
  allowed sidecars
- product validation guard:
  package-slice commits must record a \`- validated for current <slice>:\`
  block with concrete focused test, touched package build, targeted eslint,
  circular advisory with a new-cycle metric, and helper-name zero-match
  evidence in the active handoff, or give a concrete skipped rationale
- next session prompt:
  ${toAbsoluteLink('NEXT_SESSION_PROMPT.md', path.join('docs', 'process', 'NEXT_SESSION_PROMPT.md'))}
- git preflight:
  ${toAbsoluteLink('GIT_PREFLIGHT.md', path.join('docs', 'process', 'GIT_PREFLIGHT.md'))}
- read first:
  - ${toAbsoluteLink('AGENTS.md', 'AGENTS.md')}
  - ${toAbsoluteLink('program.md', 'program.md')}
  - ${toAbsoluteLink('SESSION_BOOTSTRAP_PROMPT.md', path.join('docs', 'process', 'SESSION_BOOTSTRAP_PROMPT.md'))}
  - ${toAbsoluteLink('PLAN_VS_REALITY.md', path.join('docs', 'process', 'PLAN_VS_REALITY.md'))}
  - ${toAbsoluteLink('EXTERNAL_AGENT_ACCEPTANCE.md', path.join('docs', 'process', 'EXTERNAL_AGENT_ACCEPTANCE.md'))}
  - ${toAbsoluteLink(handoffName, handoffRelPath)}

## Active Handoff

- full handoff: ${toAbsoluteLink(handoffName, handoffRelPath)}
- this generated file intentionally includes only the active slice and next
  step to keep bootstrap context small

## Current Slice

${currentSliceDetails}

## Next Step

${nextStep}
${formatOptionalHandoffSection('Open Issues', openIssues)}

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

Use this file as the compact resume entrypoint for continuing work.
If an older copied prompt or parent-directory note disagrees, follow this file.

## Resume Contract

The user prompt \`docs/process/NEXT_SESSION_PROMPT.md continue\` is sufficient.
On that prompt, read this file first, inspect the current dirty tree, then follow
\`## Next Step\`. Open ${toAbsoluteLink('CURRENT_SLICE.md', path.join('docs', 'process', 'CURRENT_SLICE.md'))} or the full handoff only when the next step needs
more history.

${POST_COMMIT_CLEAN_WORKTREE_NOTE}

## Start Here

1. Read ${toAbsoluteLink('AGENTS.md', 'AGENTS.md')}, this file, and ${toAbsoluteLink('GIT_PREFLIGHT.md', path.join('docs', 'process', 'GIT_PREFLIGHT.md'))}.
2. Run \`git status --short --branch\`; confirm dirty files match expected sidecars before editing.
3. If the next step is ambiguous, open ${toAbsoluteLink('CURRENT_SLICE.md', path.join('docs', 'process', 'CURRENT_SLICE.md'))}; open the full handoff only for details not present there.
4. If editing, run \`${startCommand}\` with every intended writable path, including the source file, direct test file, and any new helper file.
5. Continue only the next step below; do not switch product-code seams on top of unrelated dirty process work.

## Current Branch State

- branch: \`${branch}\`
- active handoff: ${toAbsoluteLink(handoffName, handoffRelPath)}
- declared writable scopes:
${formatScopeBullets(activeScopes)}
- details: ${toAbsoluteLink('CURRENT_SLICE.md', path.join('docs', 'process', 'CURRENT_SLICE.md'))}
- authority: trust this file and the active handoff over copied session prompts outside \`docs/process/\`

## Next Step

${nextStep}
${formatOptionalHandoffSection('Open Issues', openIssues)}

## Slice Lifecycle

1. Start with \`docs:start-slice\` and exact \`--scope\` values.
2. Read the target source and direct test; run the focused test once before editing when practical.
3. Make the smallest behavior-preserving extraction; keep public APIs stable.
4. Validate after the final edit with the focused test, touched package build, targeted eslint, and circular-import advisory with a new-cycle metric plus helper-name zero-match evidence. Record the commands in \`## Validation\` under a \`- validated for current <slice>:\` block. Use exact metric wording such as \`87 new cycles beyond baseline\`, and keep each helper filename and its \`matchingCycles: []\` result in the same bullet or nested continuation block. For reranking and target-cycle proof, prefer \`npm run docs:rerank-circular -- --target <file-or-file+file>\`; use \`.artifacts/autoresearch/circular.json\` only if its \`generatedAt\` and summary match the current circular run.
5. Update the active handoff and run \`${refreshCommand}\`.
6. Run \`npm run docs:current-slice -- --check --handoff ${handoffRelPath}\` and \`npm run docs:close-slice -- --json --dirty --handoff ${handoffRelPath}\`.
7. Stage only the active product files and generated \`docs/process/*\` files, then run \`npm run docs:pre-commit-slice -- --staged --handoff ${handoffRelPath}\` before committing.

## External Agent Acceptance

Before accepting a separate-agent report, compare its claimed scope with the
declared writable scopes above and require exact command/result evidence for
focused tests, targeted eslint, build, circular metrics, and precommit. Use
${toAbsoluteLink('EXTERNAL_AGENT_ACCEPTANCE.md', path.join('docs', 'process', 'EXTERNAL_AGENT_ACCEPTANCE.md'))} as the checklist.

## Guardrails

- Keep \`.artifacts/autoresearch/**\` and \`.codex\` unstaged unless the task explicitly owns them.
- Product/package commits fail precommit if staged product files are outside
  the declared writable scopes recorded in \`${ACTIVE_SLICE_SCOPE_STATE_REL_PATH}\`.
- Do not edit protected surfaces: \`program.md\`, \`results.tsv\`, \`baseline/**\`, \`harness/**\`, \`scripts/autoresearch/**\`, or \`docs/refactor/**\`.
- Product/package slice commits fail precommit unless \`## Validation\` has a
  \`- validated for current <slice>:\` block that records concrete focused
  test, touched package build, targeted eslint, circular advisory with a
  new-cycle metric, and helper-name zero-match evidence, or an explicit skipped
  rationale for any item that does not apply.
- Avoid blocked seams named in \`## Next Step\`; do not use routing model-resolution, \`glob.ts\`, \`sessionSummaryService.ts\`, or \`retry.ts\` as fallback targets unless their blockers are fixed first.
- Prefer the proven workspace test form: \`npm --workspace @google/gemini-cli-core exec -- vitest run <test> --coverage.enabled=false\`.

## RefactorFlow Sidecar

- Existing \`docs:*\` commands remain authoritative in this repo until
  RefactorFlow is promoted.
- \`npm run docs:refactorflow-status\`, \`npm run docs:refactorflow-check\`,
  and \`npm run docs:refactorflow-compare -- --handoff ${handoffRelPath}\`
  are advisory compatibility checks.
- Do not use \`workflow/state/generated/NEXT_SESSION_PROMPT.md\` as the primary
  resume prompt while the side-by-side integration is still seeded.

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

${GIT_PREFLIGHT_WORKTREE_NOTE}

## Continue Safely

- keep one writable scope at a time
- this file intentionally omits exact dirty paths; use live \`git status --short --branch\` before editing or committing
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

  const generatedFiles = await Promise.all(
    [
      {
        relativePath: path.join('docs', 'process', 'CURRENT_SLICE.md'),
        content: currentSliceContent,
      },
      {
        relativePath: path.join('docs', 'process', 'NEXT_SESSION_PROMPT.md'),
        content: nextSessionPromptContent,
      },
      {
        relativePath: path.join('docs', 'process', 'GIT_PREFLIGHT.md'),
        content: gitPreflightContent,
      },
    ].map(async (generatedFile) => ({
      ...generatedFile,
      content: await formatGeneratedMarkdown(
        generatedFile.content,
        generatedFile.relativePath,
      ),
    })),
  );

  enforceGeneratedDocLineLimits(generatedFiles);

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

    if (!quiet) {
      process.stdout.write(
        `Verified CURRENT_SLICE.md, NEXT_SESSION_PROMPT.md, and GIT_PREFLIGHT.md are up to date from ${handoffRelPath}.\n`,
      );
    }
    return;
  }

  for (const generatedFile of generatedFiles) {
    const absolutePath = path.join(repoRoot, generatedFile.relativePath);
    try {
      const existingContent = await readFile(absolutePath, 'utf8');
      if (
        !shouldWriteGeneratedContent(existingContent, generatedFile.content)
      ) {
        continue;
      }
    } catch (error) {
      if (
        !(error instanceof Error && 'code' in error && error.code === 'ENOENT')
      ) {
        throw error;
      }
    }
    await writeFile(absolutePath, generatedFile.content);
  }

  if (lifecycleEvent === 'docs:start-slice' && activeSliceScopeState) {
    await writeActiveSliceScopeState(activeSliceScopeState);
  }

  if (!quiet) {
    process.stdout.write(
      `Refreshed CURRENT_SLICE.md, NEXT_SESSION_PROMPT.md, and GIT_PREFLIGHT.md from ${handoffRelPath}.\n`,
    );
  }
}

if (isDirectRun()) {
  updateCurrentSlice().catch((error) => {
    process.stderr.write(
      `${error instanceof Error ? error.message : String(error)}\n`,
    );
    process.exitCode = 1;
  });
}
