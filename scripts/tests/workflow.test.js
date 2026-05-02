/**
 * @license
 * Copyright 2026 Google LLC
 * SPDX-License-Identifier: Apache-2.0
 */

import { describe, expect, it } from 'vitest';
import { createRequire } from 'node:module';
import {
  getArgValues,
  normalizeScopePath,
  selectLatestHandoffName,
} from '../workflow.js';

const require = createRequire(import.meta.url);
const {
  collectSliceSurfaceProblems,
  collectValidationEvidenceProblems,
  inspectChangedFileSet,
} = require('../node/lib/workflow-kit.js');

describe('getArgValues', () => {
  it('supports repeated and assignment-style arguments', () => {
    expect(
      getArgValues(
        [
          'node',
          'script.js',
          '--scope',
          'packages/core/src/config',
          '--scope=packages/core/src/config/config.test.ts',
        ],
        '--scope',
      ),
    ).toEqual([
      'packages/core/src/config',
      'packages/core/src/config/config.test.ts',
    ]);
  });
});

describe('normalizeScopePath', () => {
  it('allows explicit repo-root scope', () => {
    expect(normalizeScopePath('.')).toBe('.');
  });
});

describe('selectLatestHandoffName', () => {
  it('prefers newest modified handoff over lexicographic order', () => {
    expect(
      selectLatestHandoffName([
        {
          name: 'SESSION_HANDOFF_2026-05-99_STALE.md',
          stats: { mtimeMs: 100 },
        },
        {
          name: 'SESSION_HANDOFF_2026-05-03_ACTIVE.md',
          stats: { mtimeMs: 200 },
        },
      ]),
    ).toBe('SESSION_HANDOFF_2026-05-03_ACTIVE.md');
  });

  it('uses name order as a deterministic same-mtime tie breaker', () => {
    expect(
      selectLatestHandoffName([
        {
          name: 'SESSION_HANDOFF_2026-05-03_B.md',
          stats: { mtimeMs: 100 },
        },
        {
          name: 'SESSION_HANDOFF_2026-05-03_A.md',
          stats: { mtimeMs: 100 },
        },
      ]),
    ).toBe('SESSION_HANDOFF_2026-05-03_A.md');
  });
});

describe('RefactorFlow sidecar guards', () => {
  const manifest = {
    generated_outputs: [
      'workflow/state/generated/CURRENT_SLICE.md',
      'workflow/state/generated/NEXT_SESSION_PROMPT.md',
      'workflow/state/generated/GIT_PREFLIGHT.md',
    ],
  };

  const session = {
    session: {
      writable_scope: ['packages/core/src/tools'],
      protected_surface_exceptions: [],
    },
    validation_log: [],
    command_log: [],
  };

  it('allows the transient dirty lock but rejects a staged lock file', () => {
    const dirty = inspectChangedFileSet(
      manifest,
      session,
      {},
      {
        gitAvailable: true,
        sourceMode: 'dirty',
        paths: ['workflow/state/.session.lock'],
        entries: [{ code: '??', path: 'workflow/state/.session.lock' }],
      },
    );
    expect(dirty.workflowSidecars).toEqual(['workflow/state/.session.lock']);
    expect(dirty.forbiddenWorkflowSidecars).toEqual([]);
    expect(dirty.primaryFiles).toEqual([]);

    const staged = inspectChangedFileSet(
      manifest,
      session,
      {},
      {
        gitAvailable: true,
        sourceMode: 'staged',
        paths: ['workflow/state/.session.lock'],
        entries: [{ code: 'A', path: 'workflow/state/.session.lock' }],
      },
    );
    expect(staged.workflowSidecars).toEqual([]);
    expect(staged.forbiddenWorkflowSidecars).toEqual([
      'workflow/state/.session.lock',
    ]);
    expect(collectSliceSurfaceProblems(staged)).toContain(
      'workflow lock file(s) must not be committed: workflow/state/.session.lock',
    );
  });

  it('reports unsafe codex paths and mixed autoresearch artifacts', () => {
    const changedFiles = {
      changedPaths: [
        '.codex/session.json',
        '.artifacts/autoresearch/circular.json',
        'packages/core/src/tools/tools.ts',
      ],
      primaryFiles: ['packages/core/src/tools/tools.ts'],
      forbiddenWorkflowSidecars: [],
      emptyAddedPaths: [],
    };

    expect(collectSliceSurfaceProblems(changedFiles)).toEqual([
      'commit-unsafe path(s) are present: .codex/session.json',
      '`.artifacts/autoresearch/**` changes must be committed alone; keep generated advisory artifacts out of product and process commits.',
    ]);
  });

  it('requires exact product validation evidence for package slices', () => {
    const changedFiles = {
      primaryFiles: ['packages/core/src/tools/tools.ts'],
    };
    const incompleteSession = {
      validation_log: [
        {
          kind: 'focused_test',
          command:
            'npm --workspace @google/gemini-cli-core exec -- vitest run src/tools/tools.test.ts --coverage.enabled=false',
          status: 'passed',
        },
      ],
      command_log: [],
    };

    expect(
      collectValidationEvidenceProblems(incompleteSession, changedFiles),
    ).toEqual([
      'touched package build validation',
      'targeted eslint validation',
      'circular advisory new-cycle metric',
      'helper-name circular zero-match evidence',
    ]);

    const completeSession = {
      validation_log: [
        {
          kind: 'focused_test',
          command: 'vitest run src/tools/tools.test.ts',
          status: 'passed',
        },
        {
          kind: 'touched_scope_build',
          command: 'npm run build --workspace @google/gemini-cli-core',
          status: 'passed',
        },
        {
          kind: 'targeted_eslint',
          command:
            'npx eslint packages/core/src/tools/tools.ts packages/core/src/tools/tool-error-results.ts --max-warnings 0',
          status: 'passed',
        },
        {
          kind: 'circular_advisory',
          command: 'npm run autoresearch:eval:circular',
          evidence: ['126 new circular import cycles beyond baseline'],
          status: 'recorded',
        },
        {
          kind: 'helper_cycle_evidence',
          evidence: ['live madge helper check returned {"matchingCycles": []}'],
          status: 'recorded',
        },
      ],
      command_log: [],
    };

    expect(
      collectValidationEvidenceProblems(completeSession, changedFiles),
    ).toEqual([]);
  });
});
