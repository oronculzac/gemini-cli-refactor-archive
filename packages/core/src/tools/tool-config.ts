/**
 * @license
 * Copyright 2025 Google LLC
 * SPDX-License-Identifier: Apache-2.0
 */

import type { FileFilteringOptions } from '../config/constants.js';
import type { SandboxManager } from '../services/sandboxManager.js';
import type { FileDiscoveryService } from '../services/fileDiscoveryService.js';
import type { FileSystemService } from '../services/fileSystemService.js';
import type { WorkspaceContext } from '../utils/workspaceContext.js';
import type { ApprovalMode } from '../protocol/approval-mode.js';
import type { Storage } from '../config/storage.js';

/**
 * Structural stand-in for the file-exclusion surface consumed by tools.
 * Extracted here to avoid importing utils/ignorePatterns.ts, which has a
 * transitive dependency on config/config.ts and would create a new cycle.
 */
export interface FileExclusionsLike {
  getGlobExcludes(additionalExcludes?: string[]): string[];
}

/**
 * Minimal contract required by core filesystem/path tools (ls, read-file,
 * glob, grep, ripGrep).  Config implements this interface, so existing call
 * sites continue to work unchanged; the tools just widen their accepted type
 * from `Config` to `ToolConfig`, removing the back-edge to config/config.ts.
 *
 * Note: getBaseLlmClient() is intentionally absent — BaseLlmClient has a
 * transitive import of Config, which would re-introduce a cycle through this
 * leaf.  Tools that need LLM access (write-file, edit) keep their Config
 * dependency until a separate slice resolves that chain.
 */
export interface ToolConfig {
  getTargetDir(): string;
  validatePathAccess(
    absolutePath: string,
    checkType?: 'read' | 'write',
  ): string | null;
  getFileFilteringOptions(): FileFilteringOptions;
  getFileFilteringRespectGitIgnore(): boolean;
  getDebugMode(): boolean;
  getIdeMode(): boolean;
  getActiveModel(): string;
  getDisableLLMCorrection(): boolean;
  getApprovalMode(): ApprovalMode;
  isPlanMode(): boolean;
  getWorkspaceContext(): WorkspaceContext;
  getFileService(): FileDiscoveryService;
  getFileSystemService(): FileSystemService;
  getFileExclusions(): FileExclusionsLike;
  readonly sandboxManager: SandboxManager;
  readonly storage: Storage;
}
