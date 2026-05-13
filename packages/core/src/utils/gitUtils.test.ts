/**
 * @license
 * Copyright 2025 Google LLC
 * SPDX-License-Identifier: Apache-2.0
 */

import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import * as fs from 'node:fs/promises';
import * as os from 'node:os';
import * as path from 'node:path';
import { findGitRoot, isGitRepository } from './gitUtils.js';

describe('gitUtils', () => {
  let testRootDir: string;
  let repoRoot: string;
  let nestedDir: string;

  beforeEach(async () => {
    testRootDir = await fs.mkdtemp(path.join(os.tmpdir(), 'git-utils-test-'));
    repoRoot = path.join(testRootDir, 'repo');
    nestedDir = path.join(repoRoot, 'src', 'nested');
    await fs.mkdir(nestedDir, { recursive: true });
  });

  afterEach(async () => {
    await fs.rm(testRootDir, { recursive: true, force: true });
  });

  it('should detect the nearest git root through ancestor directories', async () => {
    await fs.mkdir(path.join(repoRoot, '.git'));
    await fs.writeFile(
      path.join(repoRoot, '.git', 'HEAD'),
      'ref: refs/heads/main',
    );

    expect(isGitRepository(nestedDir)).toBe(true);
    expect(findGitRoot(nestedDir)).toBe(repoRoot);
  });

  it('should treat a .git file as a repository marker', async () => {
    await fs.writeFile(
      path.join(repoRoot, '.git'),
      'gitdir: /tmp/worktrees/test-repo',
    );

    expect(isGitRepository(nestedDir)).toBe(true);
    expect(findGitRoot(nestedDir)).toBe(repoRoot);
  });

  it('should return false and null when no git marker exists', async () => {
    const plainDir = path.join(testRootDir, 'plain', 'child');
    await fs.mkdir(plainDir, { recursive: true });

    expect(isGitRepository(plainDir)).toBe(false);
    expect(findGitRoot(plainDir)).toBeNull();
  });
});
