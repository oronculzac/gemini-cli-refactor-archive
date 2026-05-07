/**
 * @license
 * Copyright 2026 Google LLC
 * SPDX-License-Identifier: Apache-2.0
 */

import { describe, expect, it } from 'vitest';
import { collectProductScopeDrift } from '../closeout-assist.js';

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
});
