/**
 * @license
 * Copyright 2026 Google LLC
 * SPDX-License-Identifier: Apache-2.0
 */

import * as Diff from 'diff';
import type { EditorType } from '../utils/editor-common.js';
import { modifyWithEditor } from '../tools/modifiable-tool.js';
import type {
  ToolConfirmationPayload,
  ToolEditConfirmationPayload,
} from '../protocol/tool-confirmation-payload.js';
import {
  isSchedulerModifiableTool,
  type ModifyContext,
} from './modifiable-call.js';
import type { WaitingToolCall } from './types.js';

export interface ModificationResult {
  updatedParams: Record<string, unknown>;
  updatedDiff?: string;
}

interface ModifiableToolCallContext {
  requestArgs: Record<string, unknown>;
  modifyContext: ModifyContext<Record<string, unknown>>;
}

function hasNewContent(
  payload: ToolConfirmationPayload,
): payload is ToolEditConfirmationPayload {
  return 'newContent' in payload;
}

function getModifiableToolCallContext(
  toolCall: WaitingToolCall,
  signal: AbortSignal,
): ModifiableToolCallContext | undefined {
  if (!isSchedulerModifiableTool(toolCall.tool)) {
    return undefined;
  }

  return {
    requestArgs: toolCall.request.args,
    modifyContext: toolCall.tool.getModifyContext(signal),
  };
}

async function applyInlineContentModification(
  requestArgs: Record<string, unknown>,
  modifyContext: ModifyContext<Record<string, unknown>>,
  newContent: string,
): Promise<ModificationResult> {
  const currentContent: string =
    await modifyContext.getCurrentContent(requestArgs);
  const updatedParams: Record<string, unknown> =
    modifyContext.createUpdatedParams(currentContent, newContent, requestArgs);
  const updatedDiff: string = Diff.createPatch(
    modifyContext.getFilePath(requestArgs),
    currentContent,
    newContent,
    'Current',
    'Proposed',
  );

  return {
    updatedParams,
    updatedDiff,
  };
}

export class ToolModificationHandler {
  /**
   * Handles the "Modify with Editor" flow where an external editor is launched
   * to modify the tool's parameters.
   */
  async handleModifyWithEditor(
    toolCall: WaitingToolCall,
    editorType: EditorType,
    signal: AbortSignal,
  ): Promise<ModificationResult | undefined> {
    const modifiableToolCall = getModifiableToolCallContext(toolCall, signal);
    if (!modifiableToolCall) {
      return undefined;
    }

    const confirmationDetails = toolCall.confirmationDetails;

    const contentOverrides =
      confirmationDetails.type === 'edit'
        ? {
            currentContent: confirmationDetails.originalContent,
            proposedContent: confirmationDetails.newContent,
          }
        : undefined;

    const { updatedParams, updatedDiff } = await modifyWithEditor(
      modifiableToolCall.requestArgs,
      modifiableToolCall.modifyContext,
      editorType,
      signal,
      contentOverrides,
    );

    return {
      updatedParams,
      updatedDiff,
    };
  }

  /**
   * Applies user-provided inline content updates (e.g. from the chat UI).
   */
  async applyInlineModify(
    toolCall: WaitingToolCall,
    payload: ToolConfirmationPayload,
    signal: AbortSignal,
  ): Promise<ModificationResult | undefined> {
    if (
      toolCall.confirmationDetails.type !== 'edit' ||
      !hasNewContent(payload)
    ) {
      return undefined;
    }

    const modifiableToolCall = getModifiableToolCallContext(toolCall, signal);
    if (!modifiableToolCall) {
      return undefined;
    }

    return applyInlineContentModification(
      modifiableToolCall.requestArgs,
      modifiableToolCall.modifyContext,
      payload.newContent,
    );
  }
}
