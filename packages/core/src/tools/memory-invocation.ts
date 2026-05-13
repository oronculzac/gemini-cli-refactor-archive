/**
 * @license
 * Copyright 2026 Google LLC
 * SPDX-License-Identifier: Apache-2.0
 */

import { BaseToolInvocation } from './tools.js';
import type { Storage } from '../config/storage.js';
import { ToolConfirmationOutcome } from '../protocol/tool-confirmation-outcome.js';
import type { ToolEditConfirmationDetails } from '../protocol/tool-confirmation-details-core.js';
import type { ToolResult } from '../protocol/tool-results.js';
import type { MessageBus } from '../confirmation-bus/message-bus.js';
import type { SaveMemoryParams } from './memory-runtime.js';
import { resolveMemoryFilePath } from './memory-runtime.js';
import { getMemoryConfirmationDetails } from './memory-confirmation.js';
import { executeMemorySave } from './memory-execution.js';
import { tildeifyPath } from '../utils/paths.js';

export class MemoryToolInvocation extends BaseToolInvocation<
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

    const confirmationDetails = await getMemoryConfirmationDetails({
      memoryFilePath,
      params: this.params,
      onConfirm: async (outcome: ToolConfirmationOutcome) => {
        if (outcome === ToolConfirmationOutcome.ProceedAlways) {
          MemoryToolInvocation.allowlist.add(allowlistKey);
        }
      },
    });

    this.proposedNewContent = confirmationDetails.newContent;
    return confirmationDetails;
  }

  async execute(_signal: AbortSignal): Promise<ToolResult> {
    const memoryFilePath = this.getMemoryFilePath();

    const { result, resolvedProposedNewContent } = await executeMemorySave({
      params: this.params,
      memoryFilePath,
      proposedNewContent: this.proposedNewContent,
    });

    if (resolvedProposedNewContent !== undefined) {
      this.proposedNewContent = resolvedProposedNewContent;
    }
    return result;
  }
}
