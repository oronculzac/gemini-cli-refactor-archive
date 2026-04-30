/**
 * @license
 * Copyright 2025 Google LLC
 * SPDX-License-Identifier: Apache-2.0
 */

import * as fs from 'node:fs';
import { PROJECT_ROOT_FILE } from './projectRegistryPaths.js';

export async function isSafeMigrationTarget(newPath: string): Promise<boolean> {
  if (!fs.existsSync(newPath)) {
    return true;
  }

  const files = await fs.promises.readdir(newPath);

  return (
    files.length === 0 || (files.length === 1 && files[0] === PROJECT_ROOT_FILE)
  );
}
