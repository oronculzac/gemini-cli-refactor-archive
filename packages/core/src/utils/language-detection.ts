/**
 * @license
 * Copyright 2025 Google LLC
 * SPDX-License-Identifier: Apache-2.0
 */

import * as path from 'node:path';
import { getLanguageIdentifier } from './languageIdentifiers.js';

export function getLanguageFromFilePath(filePath: string): string | undefined {
  const filename = path.basename(filePath).toLowerCase();
  const extension = path.extname(filePath).toLowerCase();

  return getLanguageIdentifier(filename, extension);
}
