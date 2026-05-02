/**
 * @license
 * Copyright 2025 Google LLC
 * SPDX-License-Identifier: Apache-2.0
 */

import {
  IDE_MAX_OPEN_FILES,
  IDE_MAX_SELECTED_TEXT_LENGTH,
} from './constants.js';
import type { IdeContext } from './types.js';

type WorkspaceOpenFiles = NonNullable<
  NonNullable<IdeContext['workspaceState']>['openFiles']
>;

function clearInactiveFileState(file: WorkspaceOpenFiles[number]): void {
  file.isActive = false;
  file.cursor = undefined;
  file.selectedText = undefined;
}

function truncateSelectedText(selectedText: string): string {
  if (selectedText.length <= IDE_MAX_SELECTED_TEXT_LENGTH) {
    return selectedText;
  }

  return (
    selectedText.substring(0, IDE_MAX_SELECTED_TEXT_LENGTH) + '... [TRUNCATED]'
  );
}

export function normalizeOpenFiles(
  openFiles: WorkspaceOpenFiles,
): WorkspaceOpenFiles {
  // Sort by timestamp descending (newest first)
  openFiles.sort((a, b) => b.timestamp - a.timestamp);

  const mostRecentFile = openFiles[0];
  if (!mostRecentFile) {
    return openFiles;
  }

  // If the most recent file is not active, then no file is active.
  if (!mostRecentFile.isActive) {
    openFiles.forEach(clearInactiveFileState);
  } else {
    // The most recent file is active. Ensure it's the only one.
    openFiles.forEach((file, index: number) => {
      if (index !== 0) {
        clearInactiveFileState(file);
      }
    });

    if (mostRecentFile.selectedText) {
      mostRecentFile.selectedText = truncateSelectedText(
        mostRecentFile.selectedText,
      );
    }
  }

  if (openFiles.length > IDE_MAX_OPEN_FILES) {
    return openFiles.slice(0, IDE_MAX_OPEN_FILES);
  }

  return openFiles;
}
