/**
 * @license
 * Copyright 2026 Google LLC
 * SPDX-License-Identifier: Apache-2.0
 */

import { describe, expect, it } from 'vitest';
import {
  getArgValues,
  normalizeScopePath,
  selectLatestHandoffName,
} from '../workflow.js';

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
