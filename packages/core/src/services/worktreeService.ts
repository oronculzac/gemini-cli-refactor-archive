/**
 * @license
 * Copyright 2026 Google LLC
 * SPDX-License-Identifier: Apache-2.0
 */

import { execa } from 'execa';
import { debugLogger } from '../utils/debugLogger.js';
import {
  cleanupWorktree,
  createWorktree,
  getProjectRootForWorktree,
  hasWorktreeChanges,
} from './worktreeUtils.js';

export {
  cleanupWorktree,
  createWorktree,
  getProjectRootForWorktree,
  getWorktreePath,
  hasWorktreeChanges,
  isGeminiWorktree,
} from './worktreeUtils.js';

export interface WorktreeInfo {
  name: string;
  path: string;
  baseSha: string;
}

/**
 * Service for managing Git worktrees within Gemini CLI.
 * Handles creation, cleanup, and environment setup for isolated sessions.
 */
export class WorktreeService {
  constructor(private readonly projectRoot: string) {}

  /**
   * Creates a new worktree and prepares the environment.
   */
  async setup(name?: string): Promise<WorktreeInfo> {
    let worktreeName = name?.trim();

    if (!worktreeName) {
      const now = new Date();
      const timestamp = now
        .toISOString()
        .replace(/[:.]/g, '-')
        .replace('T', '-')
        .replace('Z', '');
      const randomSuffix = Math.random().toString(36).substring(2, 6);
      worktreeName = `${timestamp}-${randomSuffix}`;
    }

    // Capture the base commit before creating the worktree
    const { stdout: baseSha } = await execa('git', ['rev-parse', 'HEAD'], {
      cwd: this.projectRoot,
    });

    const worktreePath = await createWorktree(this.projectRoot, worktreeName);

    return {
      name: worktreeName,
      path: worktreePath,
      baseSha: baseSha.trim(),
    };
  }

  /**
   * Checks if a worktree has changes and cleans it up if it's unmodified.
   */
  async maybeCleanup(info: WorktreeInfo): Promise<boolean> {
    const hasChanges = await hasWorktreeChanges(info.path, info.baseSha);

    if (!hasChanges) {
      try {
        await cleanupWorktree(info.path, this.projectRoot);
        debugLogger.log(
          `Automatically cleaned up unmodified worktree: ${info.path}`,
        );
        return true;
      } catch (error) {
        debugLogger.error(
          `Failed to clean up worktree ${info.path}: ${error instanceof Error ? error.message : String(error)}`,
        );
      }
    } else {
      debugLogger.debug(
        `Preserving worktree ${info.path} because it has changes.`,
      );
    }

    return false;
  }
}

export async function createWorktreeService(
  cwd: string,
): Promise<WorktreeService> {
  const projectRoot = await getProjectRootForWorktree(cwd);
  return new WorktreeService(projectRoot);
}
