/**
 * @license
 * Copyright 2025 Google LLC
 * SPDX-License-Identifier: Apache-2.0
 */

export const MIN_MESSAGES_FOR_SUMMARY = 1;

export function getSortedSessionFiles(
  allFiles: string[],
  sessionFilePrefix: string,
): string[] {
  return allFiles
    .filter(
      (file) => file.startsWith(sessionFilePrefix) && file.endsWith('.json'),
    )
    .sort((a, b) => b.localeCompare(a));
}
