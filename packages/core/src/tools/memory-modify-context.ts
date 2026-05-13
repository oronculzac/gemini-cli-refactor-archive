/**
 * @license
 * Copyright 2026 Google LLC
 * SPDX-License-Identifier: Apache-2.0
 */

import type { Storage } from '../config/storage.js';
import { readMemoryFileContent } from './memory-content.js';
import {
  getProposedMemoryContent,
  resolveMemoryFilePath,
  type SaveMemoryParams,
} from './memory-runtime.js';
import type { ModifyContext } from './modifiable-tool.js';

export function createMemoryModifyContext(
  storage?: Storage,
): ModifyContext<SaveMemoryParams> {
  return {
    getFilePath: (params: SaveMemoryParams) =>
      resolveMemoryFilePath(params, storage),
    getCurrentContent: async (params: SaveMemoryParams): Promise<string> =>
      readMemoryFileContent(resolveMemoryFilePath(params, storage)),
    getProposedContent: async (params: SaveMemoryParams): Promise<string> =>
      getProposedMemoryContent(params, storage),
    createUpdatedParams: (
      _oldContent: string,
      modifiedProposedContent: string,
      originalParams: SaveMemoryParams,
    ): SaveMemoryParams => ({
      ...originalParams,
      modified_by_user: true,
      modified_content: modifiedProposedContent,
    }),
  };
}
