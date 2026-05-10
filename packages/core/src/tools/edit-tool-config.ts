/**
 * @license
 * Copyright 2025 Google LLC
 * SPDX-License-Identifier: Apache-2.0
 */

import type { ApprovalMode } from '../protocol/approval-mode.js';
import type { FileFilteringOptions } from '../config/constants.js';
import type { FileDiscoveryService } from '../services/fileDiscoveryService.js';
import type { FileSystemService } from '../services/fileSystemService.js';

/**
 * Minimal workspace context surface used by edit/JIT/path helpers.
 */
export interface EditWorkspaceContextLike {
  getDirectories(): readonly string[];
  isPathWithinWorkspace?(path: string): boolean;
}

/**
 * Minimal context-manager surface used by JIT context discovery.
 */
export interface EditContextManagerLike {
  discoverContext(
    accessedPath: string,
    trustedRoots: readonly string[],
  ): Promise<string>;
}

export interface EditStorageLike {
  getPlansDir(): string;
  getProjectTempDir(): string;
}

export interface EditLlmClientLike {
  generateJson(...args: unknown[]): Promise<Record<string, unknown>>;
}

export interface EditToolConfig {
  getApprovalMode(): ApprovalMode;
  isPlanMode(): boolean;
  readonly storage: EditStorageLike;
  getTargetDir(): string;
  getBaseLlmClient(): EditLlmClientLike;
  getDisableLLMCorrection(): boolean;
  getIdeMode(): boolean;
  validatePathAccess(
    absolutePath: string,
    checkType?: 'read' | 'write',
  ): string | null;
  isPathAllowed?(absolutePath: string): boolean;
  getFileSystemService(): FileSystemService;
  isJitContextEnabled(): boolean;
  getContextManager(): EditContextManagerLike | undefined;
  getWorkspaceContext(): EditWorkspaceContextLike;
  getFileService(): FileDiscoveryService;
  getFileFilteringOptions(): FileFilteringOptions;
}

export interface JitContextConfig {
  isJitContextEnabled(): boolean;
  getContextManager(): EditContextManagerLike | undefined;
  getWorkspaceContext(): EditWorkspaceContextLike;
}

export interface PathCorrectorConfig {
  getTargetDir(): string;
  getWorkspaceContext(): EditWorkspaceContextLike;
  getFileService(): FileDiscoveryService;
  getFileFilteringOptions(): FileFilteringOptions;
}
