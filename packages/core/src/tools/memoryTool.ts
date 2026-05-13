/**
 * @license
 * Copyright 2025 Google LLC
 * SPDX-License-Identifier: Apache-2.0
 */

import { BaseDeclarativeTool } from './tools.js';
import { Kind } from '../protocol/tool-contracts.js';
import type { ToolResult } from '../protocol/tool-results.js';
import type { Storage } from '../config/storage.js';
import {
  DEFAULT_CONTEXT_FILENAME,
  getAllGeminiMdFilenames,
  getCurrentGeminiMdFilename,
  setGeminiMdFilename,
} from './memory-file-config.js';
import {
  getGlobalMemoryFilePathForFilename,
  getProjectMemoryFilePathForFilename,
} from './memory-paths.js';
import { type SaveMemoryParams } from './memory-runtime.js';
import { createMemoryModifyContext } from './memory-modify-context.js';
import type {
  ModifiableDeclarativeTool,
  ModifyContext,
} from './modifiable-tool.js';
import { MEMORY_TOOL_NAME } from './tool-names.js';
import type { MessageBus } from '../confirmation-bus/message-bus.js';
import { MEMORY_DEFINITION } from './definitions/coreTools.js';
import { resolveToolDeclaration } from './definitions/resolver.js';
import { MemoryToolInvocation } from './memory-invocation.js';

/**
 * Compatibility re-exports for callers that still depend on the legacy
 * `memoryTool.ts` helper surface. Internal non-tool callers should prefer
 * `tools/memory-file-config`.
 */
export {
  getAllGeminiMdFilenames,
  getCurrentGeminiMdFilename,
  setGeminiMdFilename,
};

/**
 * @deprecated Import from `tools/memory-file-config` when possible. This
 * compatibility re-export may be narrowed in a future breaking-change lane.
 */
export { DEFAULT_CONTEXT_FILENAME };

/**
 * @deprecated Import from `tools/memory-paths` or from `tools/memory-public`
 * when package-public compatibility is required. This compatibility re-export
 * may be narrowed in a future breaking-change lane.
 */
export function getGlobalMemoryFilePath(): string {
  return getGlobalMemoryFilePathForFilename(getCurrentGeminiMdFilename());
}

/**
 * @deprecated Import from `tools/memory-paths` or from `tools/memory-public`
 * when package-public compatibility is required. This compatibility re-export
 * may be narrowed in a future breaking-change lane.
 */
export function getProjectMemoryFilePath(storage: Storage): string {
  return getProjectMemoryFilePathForFilename(
    storage,
    getCurrentGeminiMdFilename(),
  );
}

export class MemoryTool
  extends BaseDeclarativeTool<SaveMemoryParams, ToolResult>
  implements ModifiableDeclarativeTool<SaveMemoryParams>
{
  static readonly Name = MEMORY_TOOL_NAME;
  private readonly storage: Storage | undefined;

  constructor(messageBus: MessageBus, storage?: Storage) {
    super(
      MemoryTool.Name,
      'SaveMemory',
      MEMORY_DEFINITION.base.description!,
      Kind.Think,
      MEMORY_DEFINITION.base.parametersJsonSchema,
      messageBus,
      true,
      false,
    );
    this.storage = storage;
  }

  protected override validateToolParamValues(
    params: SaveMemoryParams,
  ): string | null {
    if (params.fact.trim() === '') {
      return 'Parameter "fact" must be a non-empty string.';
    }

    if (params.scope === 'project' && !this.storage) {
      return 'Project-level memory is not available: storage is not initialized.';
    }

    return null;
  }

  protected createInvocation(
    params: SaveMemoryParams,
    messageBus: MessageBus,
    toolName?: string,
    displayName?: string,
  ) {
    return new MemoryToolInvocation(
      params,
      messageBus,
      toolName ?? this.name,
      displayName ?? this.displayName,
      this.storage,
    );
  }

  override getSchema(modelId?: string) {
    return resolveToolDeclaration(MEMORY_DEFINITION, modelId);
  }

  getModifyContext(_abortSignal: AbortSignal): ModifyContext<SaveMemoryParams> {
    return createMemoryModifyContext(this.storage);
  }
}
