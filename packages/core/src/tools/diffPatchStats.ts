/**
 * @license
 * Copyright 2025 Google LLC
 * SPDX-License-Identifier: Apache-2.0
 */

export interface DiffPatchLineStats {
  addedLines: number;
  removedLines: number;
  addedChars: number;
  removedChars: number;
}

type PatchLineChangeKind = 'added' | 'removed' | null;

function getPatchLineChangeKind(line: string): PatchLineChangeKind {
  if (line.startsWith('+') && !line.startsWith('+++ ')) {
    return 'added';
  }
  if (line.startsWith('-') && !line.startsWith('--- ')) {
    return 'removed';
  }
  return null;
}

export function getDiffPatchLineStats(patch: string): DiffPatchLineStats {
  const stats: DiffPatchLineStats = {
    addedLines: 0,
    removedLines: 0,
    addedChars: 0,
    removedChars: 0,
  };

  const lines = patch.split('\n');
  for (const line of lines) {
    const changeKind = getPatchLineChangeKind(line);
    if (changeKind === 'added') {
      stats.addedLines++;
      stats.addedChars += line.length - 1;
    } else if (changeKind === 'removed') {
      stats.removedLines++;
      stats.removedChars += line.length - 1;
    }
  }

  return stats;
}
