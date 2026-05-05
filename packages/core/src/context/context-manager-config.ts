/**
 * @license
 * Copyright 2025 Google LLC
 * SPDX-License-Identifier: Apache-2.0
 */

import type { GeminiCLIExtension } from '../config/types.js';

type ExtensionContextFile = Pick<
  GeminiCLIExtension,
  'isActive' | 'contextFiles' | 'name' | 'version' | 'path' | 'id'
>;

/**
 * Structural contract for extensions used by memory discovery.
 */
export interface ExtensionLoaderLike {
  getExtensions(): ExtensionContextFile[];
  start(config: unknown): Promise<void>;
  restartExtension(extension: ExtensionContextFile): Promise<void>;
}

/**
 * Structural contract for workspace context directory traversal.
 */
export interface WorkspaceContextLike {
  getDirectories(): readonly string[];
}

/**
 * Structural contract for project memory storage path access.
 */
export interface StorageLike {
  getProjectMemoryDir(): string;
}

/**
 * Structural contract for MCP client instruction provider.
 */
export interface McpClientManagerLike {
  getMcpInstructions(): string;
}

/**
 * Narrow contract consumed by ContextManager to avoid importing Config.
 */
export interface ContextManagerConfig {
  getExtensionLoader(): ExtensionLoaderLike;
  isTrustedFolder(): boolean;
  getWorkspaceContext(): WorkspaceContextLike;
  getMemoryBoundaryMarkers(): readonly string[];
  storage: StorageLike;
  getImportFormat(): 'tree' | 'flat';
  getMcpClientManager(): McpClientManagerLike | undefined;
}
