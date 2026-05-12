/**
 * @license
 * Copyright 2025 Google LLC
 * SPDX-License-Identifier: Apache-2.0
 */

import { flattenMemory, type HierarchicalMemory } from '../config/memory.js';
import {
  refreshServerHierarchicalMemory,
  type ServerHierarchicalMemoryConfig,
} from '../utils/memoryDiscovery.js';
import type { MessageActionReturn, ToolActionReturn } from './types.js';

export interface MemoryCommandConfig {
  getUserMemory(): string | HierarchicalMemory | undefined;
  getGeminiMdFileCount(): number | undefined;
  getGeminiMdFilePaths(): string[] | undefined;
  getContextManager(): MemoryCommandContextManager | undefined;
  isJitContextEnabled(): boolean;
  updateSystemInstructionIfInitialized(): void;
}

interface MemoryCommandContextManager {
  refresh(): Promise<void>;
}

export type RefreshableMemoryConfig = MemoryCommandConfig &
  ServerHierarchicalMemoryConfig;

export function showMemory(config: MemoryCommandConfig): MessageActionReturn {
  const memoryContent = flattenMemory(config.getUserMemory());
  const fileCount = config.getGeminiMdFileCount() || 0;
  let content: string;

  if (memoryContent.length > 0) {
    content = `Current memory content from ${fileCount} file(s):\n\n---\n${memoryContent}\n---`;
  } else {
    content = 'Memory is currently empty.';
  }

  return {
    type: 'message',
    messageType: 'info',
    content,
  };
}

export function addMemory(
  args?: string,
): MessageActionReturn | ToolActionReturn {
  if (!args || args.trim() === '') {
    return {
      type: 'message',
      messageType: 'error',
      content: 'Usage: /memory add <text to remember>',
    };
  }
  return {
    type: 'tool',
    toolName: 'save_memory',
    toolArgs: { fact: args.trim() },
  };
}

async function loadRefreshedMemory(config: RefreshableMemoryConfig): Promise<{
  memoryContent: string;
  fileCount: number;
}> {
  if (config.isJitContextEnabled()) {
    await config.getContextManager()?.refresh();
    return {
      memoryContent: flattenMemory(config.getUserMemory()),
      fileCount: config.getGeminiMdFileCount() || 0,
    };
  }

  const result = await refreshServerHierarchicalMemory(config);
  return {
    memoryContent: flattenMemory(result.memoryContent),
    fileCount: result.fileCount,
  };
}

export async function refreshMemory(
  config: RefreshableMemoryConfig,
): Promise<MessageActionReturn> {
  const { memoryContent, fileCount } = await loadRefreshedMemory(config);

  config.updateSystemInstructionIfInitialized();
  let content: string;

  if (memoryContent.length > 0) {
    content = `Memory reloaded successfully. Loaded ${memoryContent.length} characters from ${fileCount} file(s)`;
  } else {
    content = 'Memory reloaded successfully. No memory content found';
  }

  return {
    type: 'message',
    messageType: 'info',
    content,
  };
}

export function listMemoryFiles(
  config: MemoryCommandConfig,
): MessageActionReturn {
  const filePaths = config.getGeminiMdFilePaths() || [];
  const fileCount = filePaths.length;
  let content: string;

  if (fileCount > 0) {
    content = `There are ${fileCount} GEMINI.md file(s) in use:\n\n${filePaths.join(
      '\n',
    )}`;
  } else {
    content = 'No GEMINI.md files in use.';
  }

  return {
    type: 'message',
    messageType: 'info',
    content,
  };
}
