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
