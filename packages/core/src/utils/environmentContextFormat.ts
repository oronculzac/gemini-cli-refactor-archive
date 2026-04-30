/**
 * @license
 * Copyright 2025 Google LLC
 * SPDX-License-Identifier: Apache-2.0
 */

function formatWorkspaceDirectories(
  workspaceDirectories: readonly string[],
): string {
  return workspaceDirectories.map((dir) => `  - ${dir}`).join('\n');
}

export function createDirectoryContextString(
  workspaceDirectories: readonly string[],
  folderStructures: readonly string[],
): string {
  const dirList = formatWorkspaceDirectories(workspaceDirectories);
  const folderStructure = folderStructures.join('\n');

  return `- **Workspace Directories:**\n${dirList}
- **Directory Structure:**

${folderStructure}`;
}
