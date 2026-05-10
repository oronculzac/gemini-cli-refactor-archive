/**
 * @license
 * Copyright 2025 Google LLC
 * SPDX-License-Identifier: Apache-2.0
 */

import type { ApprovalMode } from '../protocol/approval-mode.js';
import type { FileSystemService } from '../services/fileSystemService.js';

export interface WriteFileWorkspaceContextLike {
  getDirectories(): readonly string[];
  isPathWithinWorkspace?(path: string): boolean;
}

export interface WriteFileContextManagerLike {
  discoverContext(
    accessedPath: string,
    trustedRoots: readonly string[],
  ): Promise<string>;
}

export interface WriteFileStorageLike {
  getPlansDir(): string;
  getProjectTempDir(): string;
}

export interface WriteFileLlmClientLike {
  generateJson(...args: unknown[]): Promise<Record<string, unknown>>;
}

export interface WriteFileToolConfig {
  getApprovalMode(): ApprovalMode;
  getTargetDir(): string;
  getFileSystemService(): FileSystemService;
  getBaseLlmClient(): WriteFileLlmClientLike;
  getDisableLLMCorrection(): boolean;
  getIdeMode(): boolean;
  getDebugMode(): boolean;
  validatePathAccess(absolutePath: string): string | null;
  getActiveModel(): string;
  isPlanMode(): boolean;
  storage: WriteFileStorageLike;
  isJitContextEnabled(): boolean;
  getContextManager(): WriteFileContextManagerLike | undefined;
  getWorkspaceContext(): WriteFileWorkspaceContextLike;
  isPathAllowed?(absolutePath: string): boolean;
}
