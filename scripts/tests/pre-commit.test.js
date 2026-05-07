/**
 * @license
 * Copyright 2025 Google LLC
 * SPDX-License-Identifier: Apache-2.0
 */

import { describe, expect, it } from 'vitest';
import {
  getLintStagedOptionsForBranch,
  getPartiallyStagedFiles,
} from '../pre-commit.js';
import {
  collectScopeProblems,
  collectSliceSurfaceProblems,
  collectValidationEvidenceProblems,
} from '../pre-commit-slice.js';

describe('getPartiallyStagedFiles', () => {
  it('ignores staged-only, unstaged-only, and untracked files', () => {
    const statusOutput = [
      'M  scripts/pre-commit.js',
      ' M docs/process/CURRENT_SLICE.md',
      '?? .codex',
      'A  scripts/tests/pre-commit.test.js',
    ].join('\x00');

    expect(getPartiallyStagedFiles(statusOutput)).toEqual([]);
  });

  it('returns files that have both staged and unstaged changes', () => {
    const statusOutput = [
      'MM scripts/pre-commit.js',
      'AM docs/process/SESSION_HANDOFF_2026-04-10_PROTOCOL.md',
    ].join('\x00');

    expect(getPartiallyStagedFiles(statusOutput)).toEqual([
      'scripts/pre-commit.js',
      'docs/process/SESSION_HANDOFF_2026-04-10_PROTOCOL.md',
    ]);
  });

  it('returns the destination path for renamed entries', () => {
    const statusOutput =
      'RM docs/process/NEXT_SESSION_PROMPT.md\x00docs/process/OLD_PROMPT.md';

    expect(getPartiallyStagedFiles(statusOutput)).toEqual([
      'docs/process/NEXT_SESSION_PROMPT.md',
    ]);
  });
});

describe('getLintStagedOptionsForBranch', () => {
  it('keeps default lint-staged behavior on non-refactor branches', () => {
    expect(
      getLintStagedOptionsForBranch('main', ['scripts/pre-commit.js']),
    ).toEqual({});
  });

  it('uses no-stash mode on refactor branches with whole-file staging', () => {
    expect(getLintStagedOptionsForBranch('codex/refactor/main', [])).toEqual({
      stash: false,
      revert: false,
    });
  });

  it('fails clearly on refactor branches with partially staged files', () => {
    expect(() =>
      getLintStagedOptionsForBranch('codex/refactor/main', [
        'scripts/pre-commit.js',
      ]),
    ).toThrow(/Partially staged files are not supported/);
  });
});

describe('collectValidationEvidenceProblems', () => {
  it('does not require product validation evidence for process-only slices', () => {
    const handoffContent = [
      '# Session Handoff',
      '',
      '## Validation',
      '',
      '- passed:',
      '  - `node --check scripts/pre-commit-slice.js`',
    ].join('\n');

    expect(
      collectValidationEvidenceProblems(handoffContent, {
        requireProductValidation: false,
      }),
    ).toEqual([]);
  });

  it('accepts the concrete product validation evidence expected by helper slices', () => {
    const handoffContent = [
      '# Session Handoff',
      '',
      '## Validation',
      '',
      '- validated for current stream stats extraction helper slice:',
      '  - `npm --workspace @google/gemini-cli-core exec -- vitest run src/output/stream-json-formatter.test.ts --coverage.enabled=false`',
      '  - `npm run build --workspace @google/gemini-cli-core`',
      '  - `npx eslint packages/core/src/output/stream-json-formatter.ts packages/core/src/output/stream-stats-converter.ts`',
      '  - `npm run autoresearch:eval:circular` failed on the known baseline, with 0 new circular import cycles beyond baseline for the helper',
      '  - `rg "stream-json-formatter|stream-stats-converter" .artifacts/autoresearch/circular.json` returned no matches',
    ].join('\n');

    expect(
      collectValidationEvidenceProblems(handoffContent, {
        requireProductValidation: true,
      }),
    ).toEqual([]);
  });

  it('accepts workspace-prefixed npm build commands', () => {
    const handoffContent = [
      '# Session Handoff',
      '',
      '## Validation',
      '',
      '- validated for current tracker tool config slice:',
      '  - `npm --workspace @google/gemini-cli-core exec -- vitest run src/tools/trackerTools.test.ts --coverage.enabled=false`',
      '  - `npm --workspace @google/gemini-cli-core run build`',
      '  - `npm --workspace @google/gemini-cli-core exec -- eslint src/tools/trackerTools.ts --max-warnings 0`',
      '  - `npm run autoresearch:eval:circular` exited 1 with `84 new cycles beyond baseline`.',
      '  - live madge helper check returned `{"target":"tools/tracker-tool-config.ts","cycleCount":121,"matchingCycles":[]}`',
    ].join('\n');

    expect(
      collectValidationEvidenceProblems(handoffContent, {
        requireProductValidation: true,
      }),
    ).toEqual([]);
  });

  it('requires a current validation block for product slices', () => {
    const handoffContent = [
      '# Session Handoff',
      '',
      '## Validation',
      '',
      '- passed:',
      '  - `npm --workspace @google/gemini-cli-core exec -- vitest run src/output/stream-json-formatter.test.ts --coverage.enabled=false`',
      '  - `npm run build --workspace @google/gemini-cli-core`',
      '  - `npx eslint packages/core/src/output/stream-json-formatter.ts`',
      '  - `npm run autoresearch:eval:circular` reported the known baseline',
      '  - `rg "stream-json-formatter" .artifacts/autoresearch/circular.json` returned no helper-related cycle matches',
    ].join('\n');

    expect(
      collectValidationEvidenceProblems(handoffContent, {
        requireProductValidation: true,
      }),
    ).toEqual([
      'current validation block marker (`- validated for current <slice>:`)',
    ]);
  });

  it('reports missing product validation evidence categories', () => {
    const handoffContent = [
      '# Session Handoff',
      '',
      '## Validation',
      '',
      '- validated for current stream stats extraction helper slice:',
      '  - `npm --workspace @google/gemini-cli-core exec -- vitest run src/output/stream-json-formatter.test.ts --coverage.enabled=false`',
    ].join('\n');

    expect(
      collectValidationEvidenceProblems(handoffContent, {
        requireProductValidation: true,
      }),
    ).toEqual([
      'touched package build command or skipped rationale',
      'targeted eslint command or skipped rationale',
      'circular import advisory command plus new-cycle metric or skipped rationale',
      'helper-name circular zero-match evidence or skipped rationale',
    ]);
  });

  it('checks the latest current validation block instead of older cumulative evidence', () => {
    const handoffContent = [
      '# Session Handoff',
      '',
      '## Validation',
      '',
      '- validated for current error classes extraction helper slice:',
      '  - `npm --workspace @google/gemini-cli-core exec -- vitest run src/utils/errors.test.ts --coverage.enabled=false`',
      '  - `npm run build --workspace @google/gemini-cli-core`',
      '  - `npm --workspace @google/gemini-cli-core exec -- eslint src/utils/errors.ts src/utils/errorClasses.ts --max-warnings 0`',
      '- validated for current skill frontmatter parsing helper slice:',
      '  - `npm --workspace @google/gemini-cli-core exec -- vitest run src/skills/skillLoader.test.ts --coverage.enabled=false`',
      '  - `npm run build --workspace @google/gemini-cli-core`',
      '  - `npm --workspace @google/gemini-cli-core exec -- eslint src/skills/skillLoader.ts src/skills/skillFrontmatter.ts --max-warnings 0`',
      '  - `npm run autoresearch:eval:circular` reported the known baseline',
      '  - `rg "skillFrontmatter" .artifacts/autoresearch/circular.json` returned no helper-related cycle matches',
    ].join('\n');

    expect(
      collectValidationEvidenceProblems(handoffContent, {
        requireProductValidation: true,
      }),
    ).toEqual([
      'circular import advisory command plus new-cycle metric or skipped rationale',
      'helper-name circular zero-match evidence or skipped rationale',
    ]);
  });

  it('accepts live madge helper checks when circular artifacts are stale', () => {
    const handoffContent = [
      '# Session Handoff',
      '',
      '## Validation',
      '',
      '- validated for current file utils extraction helper slice:',
      '  - `npm --workspace @google/gemini-cli-core exec -- vitest run src/utils/fileUtils.test.ts --coverage.enabled=false`',
      '  - `npm run build -w @google/gemini-cli-core`',
      '  - `npm --workspace @google/gemini-cli-core exec -- eslint src/utils/fileUtils.ts`',
      '  - `npm run autoresearch:eval:circular` failed on the known baseline, detected=399, baseline=399',
      '  - live madge helper check returned `{"cycleCount":399,"matchingCycles":[]}`',
    ].join('\n');

    expect(
      collectValidationEvidenceProblems(handoffContent, {
        requireProductValidation: true,
      }),
    ).toEqual([]);
  });

  it('requires circular advisory evidence to include a concrete new-cycle metric', () => {
    const handoffContent = [
      '# Session Handoff',
      '',
      '## Validation',
      '',
      '- validated for current circular helper slice:',
      '  - `npm --workspace @google/gemini-cli-core exec -- vitest run src/utils/foo.test.ts --coverage.enabled=false`',
      '  - `npm run build -w @google/gemini-cli-core`',
      '  - `npm --workspace @google/gemini-cli-core exec -- eslint src/utils/foo.ts`',
      '  - `npm run autoresearch:eval:circular` reported the known baseline',
      '  - `rg "foo-helper" .artifacts/autoresearch/circular.json` returned no matches',
    ].join('\n');

    expect(
      collectValidationEvidenceProblems(handoffContent, {
        requireProductValidation: true,
      }),
    ).toEqual([
      'circular import advisory command plus new-cycle metric or skipped rationale',
    ]);
  });

  it('accepts circular advisory metrics wrapped by markdown formatting', () => {
    const handoffContent = [
      '# Session Handoff',
      '',
      '## Validation',
      '',
      '- validated for current circular helper slice:',
      '  - `npm --workspace @google/gemini-cli-core exec -- vitest run src/utils/foo.test.ts --coverage.enabled=false`',
      '  - `npm run build -w @google/gemini-cli-core`',
      '  - `npm --workspace @google/gemini-cli-core exec -- eslint src/utils/foo.ts`',
      '  - `npm run autoresearch:eval:circular` exited 1 with 87 new cycles beyond',
      '    baseline.',
      '  - live madge helper check returned `{"cycleCount":205,"matchingCycles":[]}`',
    ].join('\n');

    expect(
      collectValidationEvidenceProblems(handoffContent, {
        requireProductValidation: true,
      }),
    ).toEqual([]);
  });

  it('accepts exact circular advisory failure wording with cycle(s)', () => {
    const handoffContent = [
      '# Session Handoff',
      '',
      '## Validation',
      '',
      '- validated for current circular helper slice:',
      '  - `npm --workspace @google/gemini-cli-core exec -- vitest run src/utils/foo.test.ts --coverage.enabled=false`',
      '  - `npm run build -w @google/gemini-cli-core`',
      '  - `npm --workspace @google/gemini-cli-core exec -- eslint src/utils/foo.ts`',
      '  - `npm run autoresearch:eval:circular` exited 1 with `92 new circular import cycle(s) detected beyond baseline`.',
      '  - live madge helper check returned `{"cycleCount":205,"matchingCycles":[]}`',
    ].join('\n');

    expect(
      collectValidationEvidenceProblems(handoffContent, {
        requireProductValidation: true,
      }),
    ).toEqual([]);
  });

  it('requires helper circular evidence to prove zero helper matches', () => {
    const handoffContent = [
      '# Session Handoff',
      '',
      '## Validation',
      '',
      '- validated for current circular helper slice:',
      '  - `npm --workspace @google/gemini-cli-core exec -- vitest run src/utils/foo.test.ts --coverage.enabled=false`',
      '  - `npm run build -w @google/gemini-cli-core`',
      '  - `npm --workspace @google/gemini-cli-core exec -- eslint src/utils/foo.ts`',
      '  - `npm run autoresearch:eval:circular` found 126 new circular import cycles beyond baseline',
      '  - live madge helper check returned `{"cycleCount":205}`',
    ].join('\n');

    expect(
      collectValidationEvidenceProblems(handoffContent, {
        requireProductValidation: true,
      }),
    ).toEqual([
      'helper-name circular zero-match evidence or skipped rationale',
    ]);
  });

  it('does not treat an unrelated skipped test note as skipped helper evidence', () => {
    const handoffContent = [
      '# Session Handoff',
      '',
      '## Validation',
      '',
      '- validated for current extension loader cycle slice:',
      '  - `npm --workspace @google/gemini-cli-core exec -- vitest run src/utils/extensionLoader.test.ts src/config/config.test.ts --coverage.enabled=false`',
      '    passed: 211 tests (`memoryDiscovery.test.ts` skipped from validation block due to pre-existing flakiness)',
      '  - `npm run build -w @google/gemini-cli-core`',
      '  - `npm --workspace @google/gemini-cli-core exec -- eslint src/config/types.ts src/utils/extensionLoader.ts`',
      '  - `npm run autoresearch:eval:circular` found 122 new circular import cycles beyond baseline',
      '  - helper-name zero-match evidence: live madge helper check confirmed that `config/types.ts -> utils/extensionLoader.ts` no longer creates a cycle.',
    ].join('\n');

    expect(
      collectValidationEvidenceProblems(handoffContent, {
        requireProductValidation: true,
      }),
    ).toEqual([
      'helper-name circular zero-match evidence or skipped rationale',
    ]);
  });

  it('accepts explicit category-specific skipped helper evidence', () => {
    const handoffContent = [
      '# Session Handoff',
      '',
      '## Validation',
      '',
      '- validated for current existing file cycle slice:',
      '  - `npm --workspace @google/gemini-cli-core exec -- vitest run src/utils/extensionLoader.test.ts --coverage.enabled=false`',
      '  - `npm run build -w @google/gemini-cli-core`',
      '  - `npm --workspace @google/gemini-cli-core exec -- eslint src/utils/extensionLoader.ts`',
      '  - `npm run autoresearch:eval:circular` found 122 new circular import cycles beyond baseline',
      '  - helper-name circular evidence skipped: no new helper/source file was added in this slice.',
    ].join('\n');

    expect(
      collectValidationEvidenceProblems(handoffContent, {
        requireProductValidation: true,
      }),
    ).toEqual([]);
  });

  it('requires target-cycle zero-match evidence for circular dependency slices', () => {
    const handoffContent = [
      '# Session Handoff',
      '',
      '## Current Slice',
      '',
      '- active product repair slice: break the circular dependency between config/types.ts and utils/extensionLoader.ts',
      '',
      '## Validation',
      '',
      '- validated for current existing file cycle slice:',
      '  - `npm --workspace @google/gemini-cli-core exec -- vitest run src/utils/extensionLoader.test.ts --coverage.enabled=false`',
      '  - `npm run build -w @google/gemini-cli-core`',
      '  - `npm --workspace @google/gemini-cli-core exec -- eslint src/utils/extensionLoader.ts`',
      '  - `npm run autoresearch:eval:circular` found 122 new circular import cycles beyond baseline',
      '  - helper-name circular evidence skipped: no new helper/source file was added in this slice.',
      '  - live madge helper check confirmed the target cycle is gone.',
    ].join('\n');

    expect(
      collectValidationEvidenceProblems(handoffContent, {
        requireProductValidation: true,
      }),
    ).toEqual([
      'target-cycle circular zero-match evidence with `matchingCycles: []` or returned-no-matches result',
    ]);
  });

  it('accepts target-cycle zero-match evidence for circular dependency slices', () => {
    const handoffContent = [
      '# Session Handoff',
      '',
      '## Current Slice',
      '',
      '- active product repair slice: break the circular dependency between config/types.ts and utils/extensionLoader.ts',
      '',
      '## Validation',
      '',
      '- validated for current existing file cycle slice:',
      '  - `npm --workspace @google/gemini-cli-core exec -- vitest run src/utils/extensionLoader.test.ts --coverage.enabled=false`',
      '  - `npm run build -w @google/gemini-cli-core`',
      '  - `npm --workspace @google/gemini-cli-core exec -- eslint src/utils/extensionLoader.ts`',
      '  - `npm run autoresearch:eval:circular` found 122 new circular import cycles beyond baseline',
      '  - helper-name circular evidence skipped: no new helper/source file was added in this slice.',
      '  - live madge helper check returned `{"target":"config/types.ts -> utils/extensionLoader.ts","cycleCount":196,"matchingCycles":[]}`',
    ].join('\n');

    expect(
      collectValidationEvidenceProblems(handoffContent, {
        requireProductValidation: true,
      }),
    ).toEqual([]);
  });

  it('rejects stale rerank evidence with pre-normalization target output', () => {
    const handoffContent = [
      '# Session Handoff',
      '',
      '## Current Slice',
      '',
      '- active product repair slice: break the circular dependency between agents/generalist-agent.ts and config/agent-loop-context.ts',
      '',
      '## Validation',
      '',
      '- validated for current generalist context slice:',
      '  - `npm --workspace @google/gemini-cli-core exec -- vitest run src/agents/generalist-agent.test.ts --coverage.enabled=false`',
      '  - `npm run build -w @google/gemini-cli-core`',
      '  - `npm --workspace @google/gemini-cli-core exec -- eslint src/agents/generalist-agent.ts`',
      '  - `npm run autoresearch:eval:circular` found 60 new circular import cycles beyond baseline',
      '  - helper-name circular evidence: `npm run docs:rerank-circular -- --target packages/core/src/agents/generalist-agent.ts` returned `{"target":"packages/core/src/agents/generalist-agent.ts","matchingCycles":[]}`',
    ].join('\n');

    expect(
      collectValidationEvidenceProblems(handoffContent, {
        requireProductValidation: true,
      }),
    ).toEqual([
      'stale docs:rerank-circular evidence with unnormalized `packages/core/src/...` target output',
    ]);
  });

  it('accepts rerank evidence with normalized target output', () => {
    const handoffContent = [
      '# Session Handoff',
      '',
      '## Current Slice',
      '',
      '- active product repair slice: break the circular dependency between billingEvents.ts and config/config.ts',
      '',
      '## Validation',
      '',
      '- validated for current billing events config slice:',
      '  - `npm --workspace @google/gemini-cli-core exec -- vitest run src/telemetry/billingEvents.test.ts --coverage.enabled=false`',
      '  - `npm run build -w @google/gemini-cli-core`',
      '  - `npm --workspace @google/gemini-cli-core exec -- eslint src/telemetry/billingEvents.ts`',
      '  - `npm run autoresearch:eval:circular` found 58 new circular import cycles beyond baseline',
      '  - helper-name circular evidence: `npm run docs:rerank-circular -- --target packages/core/src/telemetry/billingEvents.ts` returned `{"target":"telemetry/billingEvents.ts","matchingCycles":[]}`',
    ].join('\n');

    expect(
      collectValidationEvidenceProblems(handoffContent, {
        requireProductValidation: true,
      }),
    ).toEqual([]);
  });

  it('requires zero-match evidence for every newly added helper path', () => {
    const handoffContent = [
      '# Session Handoff',
      '',
      '## Validation',
      '',
      '- validated for current base invocation extraction slice:',
      '  - `npm --workspace @google/gemini-cli-core exec -- vitest run src/tools/base-tool-invocation.test.ts --coverage.enabled=false`',
      '  - `npm run build -w @google/gemini-cli-core`',
      '  - `npm --workspace @google/gemini-cli-core exec -- eslint src/tools/base-tool-invocation.ts src/tools/mcp-utils.ts`',
      '  - `npm run autoresearch:eval:circular` found 126 new circular import cycles beyond baseline',
      '  - live madge helper check returned `{"cycleCount":203,"matchingCycles":[]}` for `mcp-utils.ts`',
    ].join('\n');

    expect(
      collectValidationEvidenceProblems(handoffContent, {
        requireProductValidation: true,
        newHelperPaths: [
          'packages/core/src/tools/base-tool-invocation.ts',
          'packages/core/src/tools/mcp-utils.ts',
        ],
      }),
    ).toEqual([
      'helper-name circular zero-match evidence for packages/core/src/tools/base-tool-invocation.ts',
    ]);
  });

  it('accepts per-helper zero-match evidence for multiple new helpers', () => {
    const handoffContent = [
      '# Session Handoff',
      '',
      '## Validation',
      '',
      '- validated for current base invocation extraction slice:',
      '  - `npm --workspace @google/gemini-cli-core exec -- vitest run src/tools/base-tool-invocation.test.ts --coverage.enabled=false`',
      '  - `npm run build -w @google/gemini-cli-core`',
      '  - `npm --workspace @google/gemini-cli-core exec -- eslint src/tools/base-tool-invocation.ts src/tools/mcp-utils.ts`',
      '  - `npm run autoresearch:eval:circular` found 126 new circular import cycles beyond baseline',
      '  - live madge helper check returned `{"cycleCount":203,"matchingCycles":[]}` for `base-tool-invocation.ts`',
      '  - live madge helper check returned `{"cycleCount":203,"matchingCycles":[]}` for `mcp-utils.ts`',
    ].join('\n');

    expect(
      collectValidationEvidenceProblems(handoffContent, {
        requireProductValidation: true,
        newHelperPaths: [
          'packages/core/src/tools/base-tool-invocation.ts',
          'packages/core/src/tools/mcp-utils.ts',
        ],
      }),
    ).toEqual([]);
  });

  it('keeps nested helper evidence associated with its parent helper bullet', () => {
    const handoffContent = [
      '# Session Handoff',
      '',
      '## Validation',
      '',
      '- validated for current base invocation extraction slice:',
      '  - `npm --workspace @google/gemini-cli-core exec -- vitest run src/tools/base-tool-invocation.test.ts --coverage.enabled=false`',
      '  - `npm run build -w @google/gemini-cli-core`',
      '  - `npm --workspace @google/gemini-cli-core exec -- eslint src/tools/base-tool-invocation.ts src/tools/mcp-utils.ts`',
      '  - `npm run autoresearch:eval:circular` found 126 new circular import cycles beyond baseline',
      '  - helper-name circular evidence for `base-tool-invocation.ts`:',
      '    - live madge helper check returned `{"cycleCount":203,"matchingCycles":[]}`',
      '  - helper-name circular evidence for `mcp-utils.ts`:',
      '    - live madge helper check returned `{"cycleCount":203}`',
    ].join('\n');

    expect(
      collectValidationEvidenceProblems(handoffContent, {
        requireProductValidation: true,
        newHelperPaths: [
          'packages/core/src/tools/base-tool-invocation.ts',
          'packages/core/src/tools/mcp-utils.ts',
        ],
      }),
    ).toEqual([
      'helper-name circular zero-match evidence for packages/core/src/tools/mcp-utils.ts',
    ]);
  });
});

describe('collectSliceSurfaceProblems', () => {
  it('reports commit-unsafe ignored paths such as .codex', () => {
    expect(
      collectSliceSurfaceProblems({
        groups: [
          {
            id: 'package:core',
            label: 'Package: core',
            paths: ['packages/core/src/output/foo.ts'],
          },
        ],
        ignoredPaths: ['.codex'],
        emptyAddedPaths: [],
        requireProductValidation: true,
      }),
    ).toEqual(['commit-unsafe ignored path(s) are present: .codex']);
  });

  it('reports autoresearch artifacts mixed into process or product commits', () => {
    expect(
      collectSliceSurfaceProblems({
        groups: [
          {
            id: 'package:core',
            label: 'Package: core',
            paths: ['packages/core/src/output/foo.ts'],
          },
          {
            id: 'autoresearch-artifacts',
            label: 'Draft Architecture Artifacts',
            paths: ['.artifacts/autoresearch/circular.json'],
          },
        ],
      }),
    ).toEqual([
      '`.artifacts/autoresearch/**` changes must be committed alone; keep generated advisory artifacts out of product and process commits.',
    ]);
  });

  it('allows autoresearch artifact-only commits', () => {
    expect(
      collectSliceSurfaceProblems({
        groups: [
          {
            id: 'autoresearch-artifacts',
            label: 'Draft Architecture Artifacts',
            paths: ['.artifacts/autoresearch/circular.json'],
          },
        ],
      }),
    ).toEqual([]);
  });

  it('reports empty accidental files in product slices', () => {
    expect(
      collectSliceSurfaceProblems({
        groups: [
          {
            id: 'package:core',
            label: 'Package: core',
            paths: ['packages/core/src/output/foo.ts'],
          },
        ],
        emptyAddedPaths: [
          'packages/core/.geminiignore',
          'packages/core/.gitignore',
        ],
        requireProductValidation: true,
      }),
    ).toEqual([
      'new empty file(s) look accidental: packages/core/.geminiignore, packages/core/.gitignore',
    ]);
  });

  it('reports protected refactor and evaluation surfaces even when staged alone', () => {
    expect(
      collectSliceSurfaceProblems({
        groups: [
          {
            id: 'process-workflow',
            label: 'Process Workflow',
            paths: ['docs/refactor/base-tool-invocation-audit.md'],
          },
        ],
        protectedSurfacePaths: [
          'docs/refactor/base-tool-invocation-audit.md',
          'results.tsv',
        ],
      }),
    ).toEqual([
      [
        'protected refactor/evaluation surface path(s) cannot be committed by slice workflow:',
        '- docs/refactor/base-tool-invocation-audit.md',
        '- results.tsv',
        'Protected surfaces: program.md, results.tsv, baseline/**, harness/**, scripts/autoresearch/**, docs/refactor/**.',
      ].join('\n'),
    ]);
  });
});

describe('collectScopeProblems', () => {
  const coreGroup = {
    id: 'package:core',
    label: 'Package: core',
    paths: ['packages/core/src/config/config.ts'],
  };

  it('does not require scope state for process-only slices', () => {
    expect(
      collectScopeProblems({
        handoffRelPath: 'docs/process/HANDOFF.md',
        primaryGroups: [],
        requireProductValidation: false,
        scopeState: undefined,
      }),
    ).toEqual([]);
  });

  it('requires product slices to have persisted active scope state', () => {
    expect(
      collectScopeProblems({
        handoffRelPath: 'docs/process/HANDOFF.md',
        primaryGroups: [coreGroup],
        requireProductValidation: true,
        scopeState: undefined,
      }),
    ).toEqual([
      'active slice scope state is missing; run docs:start-slice with --scope so docs/process/ACTIVE_SLICE_SCOPE.json records the writable scope',
    ]);
  });

  it('rejects scope state for the wrong handoff', () => {
    expect(
      collectScopeProblems({
        handoffRelPath: 'docs/process/HANDOFF.md',
        primaryGroups: [coreGroup],
        requireProductValidation: true,
        scopeState: {
          handoffRelPath: 'docs/process/OTHER.md',
          scopes: ['packages/core/src/config'],
        },
      }),
    ).toEqual([
      'active slice scope state belongs to docs/process/OTHER.md; expected docs/process/HANDOFF.md. Rerun docs:start-slice with the intended handoff and exact --scope paths instead of manually editing docs/process/ACTIVE_SLICE_SCOPE.json',
    ]);
  });

  it('accepts product files inside directory scopes', () => {
    expect(
      collectScopeProblems({
        handoffRelPath: 'docs/process/HANDOFF.md',
        primaryGroups: [coreGroup],
        requireProductValidation: true,
        scopeState: {
          handoffRelPath: 'docs/process/HANDOFF.md',
          scopes: ['packages/core/src/config'],
        },
      }),
    ).toEqual([]);
  });

  it('rejects product files outside exact-file scopes', () => {
    expect(
      collectScopeProblems({
        handoffRelPath: 'docs/process/HANDOFF.md',
        primaryGroups: [
          {
            id: 'package:core',
            label: 'Package: core',
            paths: [
              'packages/core/src/config/config.ts',
              'packages/core/src/config/config.test.ts',
            ],
          },
        ],
        requireProductValidation: true,
        scopeState: {
          handoffRelPath: 'docs/process/HANDOFF.md',
          scopes: ['packages/core/src/config/config.ts'],
        },
      }),
    ).toEqual([
      [
        'product file(s) are outside the declared writable scope:',
        '- packages/core/src/config/config.test.ts',
        'Declared scope(s): packages/core/src/config/config.ts',
      ].join('\n'),
    ]);
  });
});
