/**
 * @license
 * Copyright 2026 Google LLC
 * SPDX-License-Identifier: Apache-2.0
 */

import { describe, expect, it } from 'vitest';
import {
  collectOutOfScopeFiles,
  collectProtectedScopeProblems,
  createActiveSliceScopeState,
  formatOptionalHandoffSection,
  GIT_PREFLIGHT_WORKTREE_NOTE,
  getDeclaredStartSliceScopes,
  normalizeGeneratedContentForCheck,
  POST_COMMIT_CLEAN_WORKTREE_NOTE,
  shouldWriteGeneratedContent,
} from '../update-current-slice.js';

describe('getDeclaredStartSliceScopes', () => {
  it('normalizes repeated, assigned, and comma-separated scopes', () => {
    expect(
      getDeclaredStartSliceScopes([
        'node',
        'scripts/update-current-slice.js',
        '--scope',
        'packages/core/src/config',
        '--scope=packages/core/src/config/config.test.ts',
        '--scope',
        'packages/core/src/config/tool-registry-factory.ts,packages/core/src/config',
      ]),
    ).toEqual([
      'packages/core/src/config',
      'packages/core/src/config/config.test.ts',
      'packages/core/src/config/tool-registry-factory.ts',
    ]);
  });

  it('rejects scopes outside the repository root', () => {
    expect(() =>
      getDeclaredStartSliceScopes([
        'node',
        'scripts/update-current-slice.js',
        '--scope',
        '../outside',
      ]),
    ).toThrow(/must stay within the repository root/);
  });
});

describe('collectOutOfScopeFiles', () => {
  it('allows declared scope paths and configured sidecars', () => {
    expect(
      collectOutOfScopeFiles(
        [
          'packages/core/src/config/config.ts',
          'docs/process/CURRENT_SLICE.md',
          '.artifacts/autoresearch/circular.json',
        ],
        ['packages/core/src/config'],
        ['docs/process/', '.artifacts/'],
      ),
    ).toEqual([]);
  });

  it('reports files outside exact declared scopes', () => {
    expect(
      collectOutOfScopeFiles(
        [
          'packages/core/src/config/config.ts',
          'packages/core/src/config/config.test.ts',
        ],
        ['packages/core/src/config/config.ts'],
        ['docs/process/', '.artifacts/'],
      ),
    ).toEqual(['packages/core/src/config/config.test.ts']);
  });
});

describe('collectProtectedScopeProblems', () => {
  it('rejects protected exact paths, directories, and broad parent scopes', () => {
    expect(
      collectProtectedScopeProblems([
        'packages/core/src/tools/tools.ts',
        'results.tsv',
        'docs/refactor/base-tool-invocation-audit.md',
        'scripts',
      ]),
    ).toEqual([
      'docs/refactor/base-tool-invocation-audit.md',
      'results.tsv',
      'scripts',
    ]);
  });

  it('allows process docs and product source scopes', () => {
    expect(
      collectProtectedScopeProblems([
        'docs/process',
        'packages/core/src/tools/tools.ts',
      ]),
    ).toEqual([]);
  });
});

describe('createActiveSliceScopeState', () => {
  it('deduplicates and sorts scopes for stable generated state', () => {
    expect(
      createActiveSliceScopeState('docs/process/HANDOFF.md', [
        'packages/core/src/config/config.ts',
        'packages/core/src/config',
        'packages/core/src/config/config.ts',
      ]),
    ).toEqual({
      schemaVersion: 1,
      handoffRelPath: 'docs/process/HANDOFF.md',
      scopes: [
        'packages/core/src/config',
        'packages/core/src/config/config.ts',
      ],
    });
  });
});

describe('formatOptionalHandoffSection', () => {
  it('includes handoff sections that should stay visible in compact prompts', () => {
    expect(
      formatOptionalHandoffSection(
        'Open Issues',
        '- Do not retry the narrow GeneralistAgent type-only slice.',
      ),
    ).toBe(
      '\n## Open Issues\n\n- Do not retry the narrow GeneralistAgent type-only slice.\n',
    );
  });

  it('omits empty handoff sections', () => {
    expect(formatOptionalHandoffSection('Open Issues', '')).toBe('');
  });
});

describe('normalizeGeneratedContentForCheck', () => {
  it('treats legacy git status snapshots as the stable preflight note', () => {
    const legacyContent = [
      '# Git Preflight',
      '',
      '- refreshed at: `2026-05-02T10:23:03.791Z`',
      '',
      '## Working Tree',
      '',
      '```text',
      '## codex/refactor/main',
      ' M packages/core/src/foo.ts',
      '?? .codex',
      '```',
      '',
      '## Continue Safely',
      '',
      '- keep one writable scope at a time',
    ].join('\n');
    const stableContent = [
      '# Git Preflight',
      '',
      '- refreshed at: `2026-05-03T01:00:00.000Z`',
      '',
      '## Working Tree',
      '',
      GIT_PREFLIGHT_WORKTREE_NOTE,
      '',
      '## Continue Safely',
      '',
      '- keep one writable scope at a time',
    ].join('\n');

    expect(normalizeGeneratedContentForCheck(legacyContent)).toBe(
      normalizeGeneratedContentForCheck(stableContent),
    );
  });
});

describe('shouldWriteGeneratedContent', () => {
  it('does not rewrite generated docs for timestamp-only changes', () => {
    const existingContent = [
      '# Current Slice',
      '',
      '- refreshed at: `2026-05-02T10:23:03.791Z`',
      '- branch: `codex/refactor/main`',
      '',
    ].join('\n');
    const generatedContent = [
      '# Current Slice',
      '',
      '- refreshed at: `2026-05-03T01:00:00.000Z`',
      '- branch: `codex/refactor/main`',
      '',
    ].join('\n');

    expect(shouldWriteGeneratedContent(existingContent, generatedContent)).toBe(
      false,
    );
  });

  it('rewrites generated docs for semantic changes', () => {
    const existingContent = [
      '# Current Slice',
      '',
      '- refreshed at: `2026-05-02T10:23:03.791Z`',
      '- branch: `codex/refactor/main`',
      '',
    ].join('\n');
    const generatedContent = [
      '# Current Slice',
      '',
      '- refreshed at: `2026-05-03T01:00:00.000Z`',
      '- branch: `codex/refactor/next`',
      '',
    ].join('\n');

    expect(shouldWriteGeneratedContent(existingContent, generatedContent)).toBe(
      true,
    );
  });
});

describe('POST_COMMIT_CLEAN_WORKTREE_NOTE', () => {
  it('tells clean resumed sessions not to recommit completed slices', () => {
    expect(POST_COMMIT_CLEAN_WORKTREE_NOTE).toContain(
      'do not rerun `docs:start-slice` or recommit stale files',
    );
    expect(POST_COMMIT_CLEAN_WORKTREE_NOTE).toContain(
      'continue with the post-commit clause',
    );
  });
});
