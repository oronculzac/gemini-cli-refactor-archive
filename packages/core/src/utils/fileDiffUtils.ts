/**
 * @license
 * Copyright 2026 Google LLC
 * SPDX-License-Identifier: Apache-2.0
 */

import type { DiffStat, FileDiff } from '../protocol/tool-results.js';
import type { ToolCallRecord } from '../services/chatRecordingService.js';

function hasObjectDiffStat(
  resultDisplay: ToolCallRecord['resultDisplay'],
): resultDisplay is FileDiff {
  return (
    typeof resultDisplay === 'object' &&
    resultDisplay !== null &&
    'diffStat' in resultDisplay &&
    typeof resultDisplay.diffStat === 'object' &&
    resultDisplay.diffStat !== null
  );
}

/**
 * Safely extracts the FileDiff object from a tool call's resultDisplay.
 * This helper performs runtime checks to ensure the object conforms to the FileDiff structure.
 * @param resultDisplay The resultDisplay property of a ToolCallRecord.
 * @returns The FileDiff object if found and valid, otherwise undefined.
 */
export function getFileDiffFromResultDisplay(
  resultDisplay: ToolCallRecord['resultDisplay'],
): FileDiff | undefined {
  return hasObjectDiffStat(resultDisplay) ? resultDisplay : undefined;
}

export function computeModelAddedAndRemovedLines(stats: DiffStat | undefined): {
  addedLines: number;
  removedLines: number;
} {
  if (!stats) {
    return {
      addedLines: 0,
      removedLines: 0,
    };
  }
  return {
    addedLines: stats.model_added_lines,
    removedLines: stats.model_removed_lines,
  };
}
