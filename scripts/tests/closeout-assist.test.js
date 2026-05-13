/**
 * @license
 * Copyright 2026 Google LLC
 * SPDX-License-Identifier: Apache-2.0
 */

import { describe, expect, it } from 'vitest';
import {
  collectProductScopeDrift,
  normalizeSourceMode,
} from '../closeout-assist.js';

describe('collectProductScopeDrift', () => {
  it('reports product files outside the active writable scope', () => {
    const drift = collectProductScopeDrift(
      [
        {
          id: 'package:core',
          paths: [
            'packages/core/src/agents/generalist-agent.ts',
            'packages/core/src/telemetry/telemetryAttributes.ts',
          ],
        },
      ],
      {
        handoffRelPath: 'docs/process/HANDOFF.md',
        scopes: ['packages/core/src/telemetry/telemetryAttributes.ts'],
      },
      'docs/process/HANDOFF.md',
    );

    expect(drift).toEqual({
      outOfScopePaths: ['packages/core/src/agents/generalist-agent.ts'],
      scopeStateStatus: 'matched',
    });
  });

  it('treats product files as unsafe when the active scope belongs to another handoff', () => {
    const drift = collectProductScopeDrift(
      [
        {
          id: 'package:core',
          paths: ['packages/core/src/telemetry/telemetryAttributes.ts'],
        },
      ],
      {
        handoffRelPath: 'docs/process/OTHER.md',
        scopes: ['packages/core/src/telemetry/telemetryAttributes.ts'],
      },
      'docs/process/HANDOFF.md',
    );

    expect(drift).toEqual({
      outOfScopePaths: ['packages/core/src/telemetry/telemetryAttributes.ts'],
      scopeStateStatus: 'handoff-mismatch',
    });
  });

  it('reports dirty source mode as clean when no status entries exist', () => {
    expect(normalizeSourceMode('dirty', [], [])).toBe('clean');
  });

  it('preserves dirty source mode when status entries exist', () => {
    expect(
      normalizeSourceMode('dirty', [{ code: ' M', path: 'file.ts' }], []),
    ).toBe('dirty');
  });

  it('preserves dirty source mode when groups exist', () => {
    expect(
      normalizeSourceMode(
        'dirty',
        [],
        [{ id: 'p', paths: ['file.ts'], statuses: [] }],
      ),
    ).toBe('dirty');
  });

  it('keeps non-dirty source modes unchanged', () => {
    expect(normalizeSourceMode('staged', [], [])).toBe('staged');
    expect(normalizeSourceMode('clean', [], [])).toBe('clean');
  });
});
