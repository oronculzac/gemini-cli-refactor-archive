/**
 * @license
 * Copyright 2026 Google LLC
 * SPDX-License-Identifier: Apache-2.0
 */

import { describe, expect, it } from 'vitest';
import { matchCycles, rankCycles } from '../rerank-circular.js';

describe('rankCycles', () => {
  it('ranks files and edges from madge cycle arrays', () => {
    const ranked = rankCycles(
      [
        [
          'packages/core/src/config/config.ts',
          'packages/core/src/tools/edit.ts',
        ],
        [
          'packages/core/src/config/config.ts',
          'packages/core/src/tools/write-file.ts',
          'packages/core/src/telemetry/loggers.ts',
        ],
      ],
      { top: 3 },
    );

    expect(ranked).toEqual({
      cycleCount: 2,
      topFiles: [
        ['config/config.ts', 2],
        ['tools/edit.ts', 1],
        ['tools/write-file.ts', 1],
      ],
      topEdges: [
        ['config/config.ts -> tools/edit.ts', 1],
        ['tools/edit.ts -> config/config.ts', 1],
        ['config/config.ts -> tools/write-file.ts', 1],
      ],
    });
  });
});

describe('matchCycles', () => {
  it('returns only cycles containing every requested target part', () => {
    expect(
      matchCycles(
        [
          [
            'packages/core/src/config/config.ts',
            'packages/core/src/tools/edit.ts',
          ],
          [
            'packages/core/src/config/config.ts',
            'packages/core/src/tools/write-file.ts',
          ],
        ],
        ['config/config.ts', 'tools/write-file.ts'],
      ),
    ).toEqual([['config/config.ts', 'tools/write-file.ts']]);
  });

  it('normalizes repo-root target paths before matching', () => {
    expect(
      matchCycles(
        [
          [
            'packages/core/src/config/config.ts',
            'packages/core/src/agents/generalist-agent.ts',
          ],
        ],
        [
          'packages/core/src/config/config.ts',
          'packages/core/src/agents/generalist-agent.ts',
        ],
      ),
    ).toEqual([['config/config.ts', 'agents/generalist-agent.ts']]);
  });
});
