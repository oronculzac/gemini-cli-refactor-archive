/**
 * @license
 * Copyright 2026 Google LLC
 * SPDX-License-Identifier: Apache-2.0
 */

import * as path from 'node:path';
import { isWithinRoot } from './fileUtils.js';
import { formatIgnoreRelativePath } from './ignorePathFormatting.js';

/**
 * Normalizes a file path to be relative to the project root and formatted for the 'ignore' library.
 *
 * @returns The normalized relative path, or null if the path is invalid or outside the root.
 */
export function getNormalizedRelativePath(
  projectRoot: string,
  filePath: string,
  isDirectory: boolean,
): string | null {
  if (!filePath || typeof filePath !== 'string') {
    return null;
  }

  const absoluteFilePath = path.resolve(projectRoot, filePath);

  // Ensure the path is within the project root
  if (!isWithinRoot(absoluteFilePath, projectRoot)) {
    return null;
  }

  const relativePath = path.relative(projectRoot, absoluteFilePath);
  return formatIgnoreRelativePath(relativePath, isDirectory);
}
