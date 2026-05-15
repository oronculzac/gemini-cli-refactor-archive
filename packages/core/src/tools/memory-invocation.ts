/**
 * @license
 * Copyright 2026 Google LLC
 * SPDX-License-Identifier: Apache-2.0
 */

import { BaseToolInvocation } from './tools.js';
import { ToolConfirmationOutcome } from '../protocol/tool-confirmation-outcome.js';
import type { ToolEditConfirmationDetails } from '../protocol/tool-confirmation-details-core.js';
import type { ToolResult } from '../protocol/tool-results.js';
import type { MessageBus } from '../confirmation-bus/message-bus.js';
import type { SaveMemoryParams } from './memory-runtime.js';
import {
  DefaultMemoryToolRuntimeBridge,
  type MemoryToolRuntimeBridge,
} from './memory-tool-runtime.js';

export class MemoryToolInvocation extends BaseToolInvocation<
  SaveMemoryParams,
  ToolResult
> {
  private static readonly allowlist: Set<string> = new Set();
  private proposedNewContent: string | undefined;

  constructor(
    params: SaveMemoryParams,
    messageBus: MessageBus,
    toolName?: string,
    displayName?: string,
    private readonly runtimeBridge: MemoryToolRuntimeBridge = new DefaultMemoryToolRuntimeBridge(),
  ) {
    super(params, messageBus, toolName, displayName);
  }

  private getMemoryFilePath(): string {
    return this.runtimeBridge.resolveMemoryFilePath(this.params);
  }

  private getMemoryDescription(): string {
    return this.runtimeBridge.getDescription(this.params);
  }

  getDescription(): string {
    return this.getMemoryDescription();
  }

  protected override async getConfirmationDetails(
    _abortSignal: AbortSignal,
  ): Promise<ToolEditConfirmationDetails | false> {
    const memoryFilePath = this.getMemoryFilePath();
    const allowlistKey = memoryFilePath;

    if (MemoryToolInvocation.allowlist.has(allowlistKey)) {
      return false;
    }

    const confirmationDetails = await this.runtimeBridge.getConfirmationDetails(
      {
        params: this.params,
        onConfirm: async (outcome: ToolConfirmationOutcome) => {
          if (outcome === ToolConfirmationOutcome.ProceedAlways) {
            MemoryToolInvocation.allowlist.add(allowlistKey);
          }
        },
      },
    );

    this.proposedNewContent = confirmationDetails.newContent;
    return confirmationDetails;
  }

  async execute(_signal: AbortSignal): Promise<ToolResult> {
    const memoryFilePath = this.getMemoryFilePath();

    const { result, resolvedProposedNewContent } =
      await this.runtimeBridge.execute({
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
