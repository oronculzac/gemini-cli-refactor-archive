/**
 * @license
 * Copyright 2026 Google LLC
 * SPDX-License-Identifier: Apache-2.0
 */

import type { Storage } from '../config/storage.js';
import type { ToolConfirmationOutcome } from '../protocol/tool-confirmation-outcome.js';
import type { ToolEditConfirmationDetails } from '../protocol/tool-confirmation-details-core.js';
import type { ExecuteMemorySaveResult } from './memory-execution.js';
import type { SaveMemoryParams } from './memory-runtime.js';
import { resolveMemoryFilePath } from './memory-runtime.js';
import { getMemoryConfirmationDetails } from './memory-confirmation.js';
import { executeMemorySave } from './memory-execution.js';
import { tildeifyPath } from '../utils/paths.js';

export interface MemoryToolRuntimeBridge {
  resolveMemoryFilePath(params: SaveMemoryParams): string;
  getDescription(params: SaveMemoryParams): string;
  getConfirmationDetails(params: {
    params: SaveMemoryParams;
    onConfirm?: (outcome: ToolConfirmationOutcome) => Promise<void> | void;
  }): Promise<ToolEditConfirmationDetails>;
  execute(params: {
    params: SaveMemoryParams;
    memoryFilePath: string;
    proposedNewContent?: string;
  }): Promise<ExecuteMemorySaveResult>;
}

export class DefaultMemoryToolRuntimeBridge implements MemoryToolRuntimeBridge {
  constructor(private readonly storage?: Storage) {}

  resolveMemoryFilePath(params: SaveMemoryParams): string {
    return resolveMemoryFilePath(params, this.storage);
  }

  getDescription(params: SaveMemoryParams): string {
    return `in ${tildeifyPath(this.resolveMemoryFilePath(params))}`;
  }

  async getConfirmationDetails({
    params,
    onConfirm,
  }: {
    params: SaveMemoryParams;
    onConfirm?: (outcome: ToolConfirmationOutcome) => Promise<void> | void;
  }): Promise<ToolEditConfirmationDetails> {
    return getMemoryConfirmationDetails({
      memoryFilePath: this.resolveMemoryFilePath(params),
      params,
      onConfirm,
    });
  }

  async execute({
    params,
    memoryFilePath,
    proposedNewContent,
  }: {
    params: SaveMemoryParams;
    memoryFilePath: string;
    proposedNewContent?: string;
  }): Promise<ExecuteMemorySaveResult> {
    return executeMemorySave({
      params,
      memoryFilePath,
      proposedNewContent,
    });
  }
}
