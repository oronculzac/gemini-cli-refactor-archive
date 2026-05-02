/**
 * @license
 * Copyright 2025 Google LLC
 * SPDX-License-Identifier: Apache-2.0
 */

import fs from 'node:fs';
import fsPromises from 'node:fs/promises';
import path from 'node:path';
import { readWasmBinaryFromDisk, loadWasmBinary } from './wasmUtils.js';
import {
  processSingleFileContent,
  type ProcessedFileReadResult,
} from './fileProcessor.js';
import { readFileWithEncoding, DEFAULT_ENCODING } from './fileReader.js';

export { detectBOM } from './unicodeEncoding.js';
export { sanitizeFilenamePart, TOOL_OUTPUTS_DIR } from './toolOutputPaths.js';
export {
  getSpecificMimeType,
  isEmpty,
  isBinaryFile,
  detectFileType,
} from './fileType.js';
export {
  formatTruncatedToolOutput,
  saveTruncatedToolOutput,
} from './toolOutputUtils.js';
export { readWasmBinaryFromDisk, loadWasmBinary };
export { processSingleFileContent, type ProcessedFileReadResult };
export { readFileWithEncoding, DEFAULT_ENCODING };

/**
 * Checks if a path is within a given root directory.
 * @param pathToCheck The absolute path to check.
 * @param rootDirectory The absolute root directory.
 * @returns True if the path is within the root directory, false otherwise.
 */
export function isWithinRoot(
  pathToCheck: string,
  rootDirectory: string,
): boolean {
  const normalizedPathToCheck = path.resolve(pathToCheck);
  const normalizedRootDirectory = path.resolve(rootDirectory);

  // Ensure the rootDirectory path ends with a separator for correct startsWith comparison,
  // unless it's the root path itself (e.g., '/' or 'C:\').
  const rootWithSeparator =
    normalizedRootDirectory === path.sep ||
    normalizedRootDirectory.endsWith(path.sep)
      ? normalizedRootDirectory
      : normalizedRootDirectory + path.sep;

  return (
    normalizedPathToCheck === normalizedRootDirectory ||
    normalizedPathToCheck.startsWith(rootWithSeparator)
  );
}

/**
 * Safely resolves a path to its real path if it exists, otherwise returns the absolute resolved path.
 */
export function getRealPath(filePath: string): string {
  try {
    return fs.realpathSync(filePath);
  } catch {
    return path.resolve(filePath);
  }
}

export async function fileExists(filePath: string): Promise<boolean> {
  try {
    await fsPromises.access(filePath, fs.constants.F_OK);
    return true;
  } catch (_: unknown) {
    return false;
  }
}
