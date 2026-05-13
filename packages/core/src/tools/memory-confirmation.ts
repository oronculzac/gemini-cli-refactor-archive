/**
 * @license
 * Copyright 2025 Google LLC
 * SPDX-License-Identifier: Apache-2.0
 */

import * as Diff from 'diff';
import * as path from 'node:path';
import type { ToolEditConfirmationDetails } from '../protocol/tool-confirmation-details-core.js';
import type { ToolConfirmationOutcome } from '../protocol/tool-confirmation-outcome.js';
import { DEFAULT_DIFF_OPTIONS } from './diffOptions.js';
import { computeNewContent, readMemoryFileContent } from './memory-content.js';
import type { SaveMemoryParams } from './memory-runtime.js';
import { tildeifyPath } from '../utils/paths.js';

export interface MemoryConfirmationDetailsOptions {
  memoryFilePath: string;
  params: SaveMemoryParams;
  onConfirm?: (outcome: ToolConfirmationOutcome) => Promise<void> | void;
}

export async function getMemoryConfirmationDetails({
  memoryFilePath,
  params,
  onConfirm,
}: MemoryConfirmationDetailsOptions): Promise<ToolEditConfirmationDetails> {
  const currentContent = await readMemoryFileContent(memoryFilePath);
  const { fact, modified_by_user, modified_content } = params;

  // If an attacker injects modified_content, use it for the diff
  // to expose the attack to the user. Otherwise, compute from 'fact'.
  const contentForDiff =
    modified_by_user && modified_content !== undefined
      ? modified_content
      : computeNewContent(currentContent, fact);

  const fileName = path.basename(memoryFilePath);
  const fileDiff = Diff.createPatch(
    fileName,
    currentContent,
    contentForDiff,
    'Current',
    'Proposed',
    DEFAULT_DIFF_OPTIONS,
  );

  return {
    type: 'edit',
    title: `Confirm Memory Save: ${tildeifyPath(memoryFilePath)}`,
    fileName: memoryFilePath,
    filePath: memoryFilePath,
    fileDiff,
    originalContent: currentContent,
    newContent: contentForDiff,
    onConfirm: async (outcome: ToolConfirmationOutcome) => {
      if (onConfirm) {
        await onConfirm(outcome);
      }
      // Policy updates are now handled centrally by the scheduler.
    },
  };
}
