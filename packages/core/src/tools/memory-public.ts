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

/**
 * Package-public compatibility re-exports for filename-state helpers. Internal
 * callers should prefer `tools/memory-file-config`; this shell preserves the
 * supported package entrypoint surface.
 */
export {
  getAllGeminiMdFilenames,
  getCurrentGeminiMdFilename,
  setGeminiMdFilename,
};

/**
 * @deprecated Import from `tools/memory-file-config` when possible. This
 * compatibility export may be narrowed in a future breaking-change lane.
 */
export { DEFAULT_CONTEXT_FILENAME };

/**
 * @deprecated Import from `tools/memory-paths` or use narrower runtime owners
 * when possible. This compatibility export may be narrowed in a future
 * breaking-change lane.
 */
export function getGlobalMemoryFilePath(): string {
  return getGlobalMemoryFilePathForFilename(getCurrentGeminiMdFilename());
}

/**
 * @deprecated Import from `tools/memory-paths` or use narrower runtime owners
 * when possible. This compatibility export may be narrowed in a future
 * breaking-change lane.
 */
export function getProjectMemoryFilePath(storage: Storage): string {
  return getProjectMemoryFilePathForFilename(
    storage,
    getCurrentGeminiMdFilename(),
  );
}
