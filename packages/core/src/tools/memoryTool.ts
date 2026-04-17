/**
 * @license
 * Copyright 2025 Google LLC
 * SPDX-License-Identifier: Apache-2.0
 */

import { BaseDeclarativeTool, BaseToolInvocation } from './tools.js';
import { Kind } from '../protocol/tool-contracts.js';
import type { ToolEditConfirmationDetails } from '../protocol/tool-confirmation-details-core.js';
import { ToolConfirmationOutcome } from '../protocol/tool-confirmation-outcome.js';
import type { ToolResult } from '../protocol/tool-results.js';
import * as fs from 'node:fs/promises';
import * as path from 'node:path';
import type { Storage } from '../config/storage.js';
import * as Diff from 'diff';
import { DEFAULT_DIFF_OPTIONS } from './diffOptions.js';
import { computeNewContent, readMemoryFileContent } from './memory-content.js';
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
import {
  getProposedMemoryContent,
  resolveMemoryFilePath,
  type SaveMemoryParams,
} from './memory-runtime.js';
import { tildeifyPath } from '../utils/paths.js';
import type {
  ModifiableDeclarativeTool,
  ModifyContext,
} from './modifiable-tool.js';
import { ToolErrorType } from './tool-error.js';
import { MEMORY_TOOL_NAME } from './tool-names.js';
import type { MessageBus } from '../confirmation-bus/message-bus.js';
import { MEMORY_DEFINITION } from './definitions/coreTools.js';
import { resolveToolDeclaration } from './definitions/resolver.js';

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

class MemoryToolInvocation extends BaseToolInvocation<
  SaveMemoryParams,
  ToolResult
> {
  private static readonly allowlist: Set<string> = new Set();
  private proposedNewContent: string | undefined;
  private readonly storage: Storage | undefined;

  constructor(
    params: SaveMemoryParams,
    messageBus: MessageBus,
    toolName?: string,
    displayName?: string,
    storage?: Storage,
  ) {
    super(params, messageBus, toolName, displayName);
    this.storage = storage;
  }

  private getMemoryFilePath(): string {
    return resolveMemoryFilePath(this.params, this.storage);
  }

  getDescription(): string {
    const memoryFilePath = this.getMemoryFilePath();
    return `in ${tildeifyPath(memoryFilePath)}`;
  }

  protected override async getConfirmationDetails(
    _abortSignal: AbortSignal,
  ): Promise<ToolEditConfirmationDetails | false> {
    const memoryFilePath = this.getMemoryFilePath();
    const allowlistKey = memoryFilePath;

    if (MemoryToolInvocation.allowlist.has(allowlistKey)) {
      return false;
    }

    const currentContent = await readMemoryFileContent(memoryFilePath);
    const { fact, modified_by_user, modified_content } = this.params;

    // If an attacker injects modified_content, use it for the diff
    // to expose the attack to the user. Otherwise, compute from 'fact'.
    const contentForDiff =
      modified_by_user && modified_content !== undefined
        ? modified_content
        : computeNewContent(currentContent, fact);

    this.proposedNewContent = contentForDiff;

    const fileName = path.basename(memoryFilePath);
    const fileDiff = Diff.createPatch(
      fileName,
      currentContent,
      this.proposedNewContent,
      'Current',
      'Proposed',
      DEFAULT_DIFF_OPTIONS,
    );

    const confirmationDetails: ToolEditConfirmationDetails = {
      type: 'edit',
      title: `Confirm Memory Save: ${tildeifyPath(memoryFilePath)}`,
      fileName: memoryFilePath,
      filePath: memoryFilePath,
      fileDiff,
      originalContent: currentContent,
      newContent: this.proposedNewContent,
      onConfirm: async (outcome: ToolConfirmationOutcome) => {
        if (outcome === ToolConfirmationOutcome.ProceedAlways) {
          MemoryToolInvocation.allowlist.add(allowlistKey);
        }
        // Policy updates are now handled centrally by the scheduler
      },
    };
    return confirmationDetails;
  }

  async execute(_signal: AbortSignal): Promise<ToolResult> {
    const { fact, modified_by_user, modified_content } = this.params;
    const memoryFilePath = this.getMemoryFilePath();

    try {
      let contentToWrite: string;
      let successMessage: string;

      // Sanitize the fact for use in the success message, matching the sanitization
      // that happened inside computeNewContent.
      const sanitizedFact = fact.replace(/[\r\n]/g, ' ').trim();

      if (modified_by_user && modified_content !== undefined) {
        // User modified the content, so that is the source of truth.
        contentToWrite = modified_content;
        successMessage = `Okay, I've updated the memory file with your modifications.`;
      } else {
        // User approved the proposed change without modification.
        // The source of truth is the exact content proposed during confirmation.
        if (this.proposedNewContent === undefined) {
          // This case can be hit in flows without a confirmation step (e.g., --auto-confirm).
          // As a fallback, we recompute the content now. This is safe because
          // computeNewContent sanitizes the input.
          const currentContent = await readMemoryFileContent(memoryFilePath);
          this.proposedNewContent = computeNewContent(currentContent, fact);
        }
        contentToWrite = this.proposedNewContent;
        successMessage = `Okay, I've remembered that: "${sanitizedFact}"`;
      }

      await fs.mkdir(path.dirname(memoryFilePath), {
        recursive: true,
      });
      await fs.writeFile(memoryFilePath, contentToWrite, 'utf-8');

      return {
        llmContent: JSON.stringify({
          success: true,
          message: successMessage,
        }),
        returnDisplay: successMessage,
      };
    } catch (error) {
      const errorMessage =
        error instanceof Error ? error.message : String(error);
      return {
        llmContent: JSON.stringify({
          success: false,
          error: `Failed to save memory. Detail: ${errorMessage}`,
        }),
        returnDisplay: `Error saving memory: ${errorMessage}`,
        error: {
          message: errorMessage,
          type: ToolErrorType.MEMORY_TOOL_EXECUTION_ERROR,
        },
      };
    }
  }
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

  private resolveMemoryFilePath(params: SaveMemoryParams): string {
    return resolveMemoryFilePath(params, this.storage);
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
    return {
      getFilePath: (params: SaveMemoryParams) =>
        this.resolveMemoryFilePath(params),
      getCurrentContent: async (params: SaveMemoryParams): Promise<string> =>
        readMemoryFileContent(this.resolveMemoryFilePath(params)),
      getProposedContent: async (params: SaveMemoryParams): Promise<string> =>
        getProposedMemoryContent(params, this.storage),
      createUpdatedParams: (
        _oldContent: string,
        modifiedProposedContent: string,
        originalParams: SaveMemoryParams,
      ): SaveMemoryParams => ({
        ...originalParams,
        modified_by_user: true,
        modified_content: modifiedProposedContent,
      }),
    };
  }
}
