/**
 * @license
 * Copyright 2026 Google LLC
 * SPDX-License-Identifier: Apache-2.0
 */

import * as path from 'node:path';
import * as fs from 'node:fs/promises';
import { realpathSync } from 'node:fs';
import { execa } from 'execa';
import { debugLogger } from '../utils/debugLogger.js';

export async function getProjectRootForWorktree(cwd: string): Promise<string> {
  try {
    const { stdout } = await execa('git', ['rev-parse', '--git-common-dir'], {
      cwd,
    });
    const gitCommonDir = stdout.trim();
    const absoluteGitDir = path.isAbsolute(gitCommonDir)
      ? gitCommonDir
      : path.resolve(cwd, gitCommonDir);

    // The project root is the parent of the .git directory/file
    return path.dirname(absoluteGitDir);
  } catch (e: unknown) {
    debugLogger.debug(
      `Failed to get project root for worktree at ${cwd}: ${e instanceof Error ? e.message : String(e)}`,
    );
    return cwd;
  }
}

export function getWorktreePath(projectRoot: string, name: string): string {
  return path.join(projectRoot, '.gemini', 'worktrees', name);
}

export async function createWorktree(
  projectRoot: string,
  name: string,
): Promise<string> {
  const worktreePath = getWorktreePath(projectRoot, name);
  const branchName = `worktree-${name}`;

  await execa('git', ['worktree', 'add', worktreePath, '-b', branchName], {
    cwd: projectRoot,
  });

  return worktreePath;
}

export function isGeminiWorktree(
  dirPath: string,
  projectRoot: string,
): boolean {
  try {
    const realDirPath = realpathSync(dirPath);
    const realProjectRoot = realpathSync(projectRoot);
    const worktreesBaseDir = path.join(realProjectRoot, '.gemini', 'worktrees');
    const relative = path.relative(worktreesBaseDir, realDirPath);
    return !relative.startsWith('..') && !path.isAbsolute(relative);
  } catch {
    return false;
  }
}

async function hasUncommittedWorktreeChanges(
  dirPath: string,
): Promise<boolean> {
  const { stdout: status } = await execa('git', ['status', '--porcelain'], {
    cwd: dirPath,
  });
  return status.trim() !== '';
}

async function hasWorktreeHeadMoved(
  dirPath: string,
  baseSha?: string,
): Promise<boolean> {
  if (!baseSha) {
    return false;
  }

  const { stdout: currentSha } = await execa('git', ['rev-parse', 'HEAD'], {
    cwd: dirPath,
  });
  return currentSha.trim() !== baseSha;
}

export async function hasWorktreeChanges(
  dirPath: string,
  baseSha?: string,
): Promise<boolean> {
  try {
    if (await hasUncommittedWorktreeChanges(dirPath)) {
      return true;
    }

    return await hasWorktreeHeadMoved(dirPath, baseSha);
  } catch (e: unknown) {
    debugLogger.debug(
      `Failed to check worktree changes at ${dirPath}: ${e instanceof Error ? e.message : String(e)}`,
    );
    // If any git command fails, assume the worktree is dirty to be safe.
    return true;
  }
}

export async function cleanupWorktree(
  dirPath: string,
  projectRoot: string,
): Promise<void> {
  try {
    await fs.access(dirPath);
  } catch {
    return; // Worktree already gone
  }

  let branchName: string | undefined;

  try {
    // 1. Discover the branch name associated with this worktree path
    const { stdout } = await execa(
      'git',
      ['-C', dirPath, 'branch', '--show-current'],
      {
        cwd: projectRoot,
      },
    );
    branchName = stdout.trim() || undefined;

    // 2. Remove the worktree
    await execa('git', ['worktree', 'remove', dirPath, '--force'], {
      cwd: projectRoot,
    });
  } catch (e: unknown) {
    debugLogger.debug(
      `Failed to remove worktree ${dirPath}: ${e instanceof Error ? e.message : String(e)}`,
    );
  } finally {
    // 3. Delete the branch if we found it
    if (branchName) {
      try {
        await execa('git', ['branch', '-D', branchName], {
          cwd: projectRoot,
        });
      } catch (e: unknown) {
        debugLogger.debug(
          `Failed to delete branch ${branchName}: ${e instanceof Error ? e.message : String(e)}`,
        );
      }
    }
  }
}
