/**
 * @license
 * Copyright 2025 Google LLC
 * SPDX-License-Identifier: Apache-2.0
 */

import * as path from 'node:path';
import { Storage } from '../config/storage.js';

export function getGlobalMemoryFilePathForFilename(filename: string): string {
  return path.join(Storage.getGlobalGeminiDir(), filename);
}

export function getProjectMemoryFilePathForFilename(
  storage: Storage,
  filename: string,
): string {
  return path.join(storage.getProjectMemoryDir(), filename);
}
