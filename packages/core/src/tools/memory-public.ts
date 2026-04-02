/**
 * @license
 * Copyright 2025 Google LLC
 * SPDX-License-Identifier: Apache-2.0
 */

import type { Storage } from '../config/storage.js';
import {
  DEFAULT_CONTEXT_FILENAME,
  getAllGeminiMdFilenames,
  getCurrentGeminiMdFilename,
  setGeminiMdFilename,
} from './memory-file-config.js';
import {
  getGlobalMemoryFilePathForFilename,
  getProjectMemoryFilePathForFilename,
} from './memory-paths.js';

export {
  DEFAULT_CONTEXT_FILENAME,
  getAllGeminiMdFilenames,
  getCurrentGeminiMdFilename,
  setGeminiMdFilename,
};

export function getGlobalMemoryFilePath(): string {
  return getGlobalMemoryFilePathForFilename(getCurrentGeminiMdFilename());
}

export function getProjectMemoryFilePath(storage: Storage): string {
  return getProjectMemoryFilePathForFilename(
    storage,
    getCurrentGeminiMdFilename(),
  );
}
