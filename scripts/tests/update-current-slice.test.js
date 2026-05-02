/**
 * @license
 * Copyright 2026 Google LLC
 * SPDX-License-Identifier: Apache-2.0
 */

import { describe, expect, it } from 'vitest';
import {
  GIT_PREFLIGHT_WORKTREE_NOTE,
  normalizeGeneratedContentForCheck,
} from '../update-current-slice.js';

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
