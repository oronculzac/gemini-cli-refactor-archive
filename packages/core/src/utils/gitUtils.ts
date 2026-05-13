/**
 * @license
 * Copyright 2025 Google LLC
 * SPDX-License-Identifier: Apache-2.0
 */

import * as fs from 'node:fs';
import * as path from 'node:path';

function isValidGitMarker(gitPath: string): boolean {
  let markerStat: fs.Stats;
  try {
    markerStat = fs.statSync(gitPath);
  } catch (_error) {
    return false;
  }

  if (markerStat.isDirectory()) {
    // Treat a `.git` directory as a repository only when it contains `HEAD`.
    // This avoids false positives from unrelated directories named `.git`.
    try {
      return fs.existsSync(path.join(gitPath, 'HEAD'));
    } catch (_error) {
      return false;
    }
  }

  if (markerStat.isFile()) {
    try {
      const contents = fs.readFileSync(gitPath, 'utf8').trim();
      return contents.startsWith('gitdir:');
    } catch (_error) {
      return false;
    }
  }

  return false;
}

function findNearestGitRoot(directory: string): string | null {
  let currentDir = path.resolve(directory);

  while (true) {
    const gitDir = path.join(currentDir, '.git');

    // Check `.git` marker with validation to avoid false positives.
    if (isValidGitMarker(gitDir)) {
      return currentDir;
    }

    const parentDir = path.dirname(currentDir);

    // If we've reached the root directory, stop searching
    if (parentDir === currentDir) {
      return null;
    }

    currentDir = parentDir;
  }
}

/**
 * Checks if a directory is within a git repository
 * @param directory The directory to check
 * @returns true if the directory is in a git repository, false otherwise
 */
export function isGitRepository(directory: string): boolean {
  try {
    return findNearestGitRoot(directory) !== null;
  } catch (_error) {
    // If any filesystem error occurs, assume not a git repo
    return false;
  }
}

/**
 * Finds the root directory of a git repository
 * @param directory Starting directory to search from
 * @returns The git repository root path, or null if not in a git repository
 */
export function findGitRoot(directory: string): string | null {
  try {
    return findNearestGitRoot(directory);
  } catch (_error) {
    return null;
  }
}
