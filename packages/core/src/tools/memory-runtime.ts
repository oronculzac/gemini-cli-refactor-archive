/**
 * @license
 * Copyright 2025 Google LLC
 * SPDX-License-Identifier: Apache-2.0
 */

import type { Storage } from '../config/storage.js';
import { computeNewContent, readMemoryFileContent } from './memory-content.js';
import { getCurrentGeminiMdFilename } from './memory-file-config.js';
import {
  getGlobalMemoryFilePathForFilename,
  getProjectMemoryFilePathForFilename,
} from './memory-paths.js';

export interface SaveMemoryParams {
  fact: string;
  scope?: 'global' | 'project';
  modified_by_user?: boolean;
  modified_content?: string;
}

export function resolveMemoryFilePath(
  params: Pick<SaveMemoryParams, 'scope'>,
  storage?: Storage,
): string {
  const filename = getCurrentGeminiMdFilename();
  if (params.scope === 'project' && storage) {
    return getProjectMemoryFilePathForFilename(storage, filename);
  }
  return getGlobalMemoryFilePathForFilename(filename);
}

export async function getProposedMemoryContent(
  params: SaveMemoryParams,
  storage?: Storage,
): Promise<string> {
  const filePath = resolveMemoryFilePath(params, storage);
  const currentContent = await readMemoryFileContent(filePath);
  const { fact, modified_by_user, modified_content } = params;

  return modified_by_user && modified_content !== undefined
    ? modified_content
    : computeNewContent(currentContent, fact);
}
