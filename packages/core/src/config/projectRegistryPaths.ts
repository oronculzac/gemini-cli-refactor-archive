/**
 * @license
 * Copyright 2025 Google LLC
 * SPDX-License-Identifier: Apache-2.0
 */

import * as os from 'node:os';
import * as path from 'node:path';

export const PROJECT_ROOT_FILE = '.project_root';

export function normalizeProjectPath(projectPath: string): string {
  let resolved = path.resolve(projectPath);
  if (os.platform() === 'win32') {
    resolved = resolved.toLowerCase();
  }
  return resolved;
}

export function slugifyProjectName(text: string): string {
  return (
    text
      .toLowerCase()
      .replace(/[^a-z0-9]/g, '-')
      .replace(/-+/g, '-')
      .replace(/^-|-$/g, '') || 'project'
  );
}

export function getProjectSlugDir(baseDir: string, slug: string): string {
  return path.join(baseDir, slug);
}

export function getProjectRootMarkerPath(
  baseDir: string,
  slug: string,
): string {
  return path.join(getProjectSlugDir(baseDir, slug), PROJECT_ROOT_FILE);
}
