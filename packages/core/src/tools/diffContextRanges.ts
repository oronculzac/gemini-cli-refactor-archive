/**
 * @license
 * Copyright 2026 Google LLC
 * SPDX-License-Identifier: Apache-2.0
 */

export type DiffContextRange = {
  start: number;
  end: number;
};

export function mergeExpandedRanges(
  expandedRanges: DiffContextRange[],
): DiffContextRange[] {
  const mergedRanges: DiffContextRange[] = [];
  if (expandedRanges.length === 0) {
    return mergedRanges;
  }

  expandedRanges.sort((a, b) => a.start - b.start);
  let current = expandedRanges[0];

  for (let i = 1; i < expandedRanges.length; i++) {
    const next = expandedRanges[i];
    if (next.start <= current.end) {
      current.end = Math.max(current.end, next.end);
    } else {
      mergedRanges.push(current);
      current = next;
    }
  }

  mergedRanges.push(current);
  return mergedRanges;
}
