/**
 * @license
 * Copyright 2026 Google LLC
 * SPDX-License-Identifier: Apache-2.0
 */

import * as Diff from 'diff';
import type { EditorType } from '../utils/editor.js';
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

function hasNewContent(
  payload: ToolConfirmationPayload,
): payload is ToolEditConfirmationPayload {
  return 'newContent' in payload;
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
    if (!isSchedulerModifiableTool(toolCall.tool)) {
      return undefined;
    }

    const requestArgs = toolCall.request.args;
    const confirmationDetails = toolCall.confirmationDetails;
    const modifyContext: ModifyContext<Record<string, unknown>> =
      toolCall.tool.getModifyContext(signal);

    const contentOverrides =
      confirmationDetails.type === 'edit'
        ? {
            currentContent: confirmationDetails.originalContent,
            proposedContent: confirmationDetails.newContent,
          }
        : undefined;

    const { updatedParams, updatedDiff } = await modifyWithEditor(
      requestArgs,
      modifyContext,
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
      !hasNewContent(payload) ||
      !isSchedulerModifiableTool(toolCall.tool)
    ) {
      return undefined;
    }

    const requestArgs = toolCall.request.args;
    const modifyContext: ModifyContext<Record<string, unknown>> =
      toolCall.tool.getModifyContext(signal);
    const currentContent: string =
      await modifyContext.getCurrentContent(requestArgs);

    const updatedParams: Record<string, unknown> =
      modifyContext.createUpdatedParams(
        currentContent,
        payload.newContent,
        requestArgs,
      );

    const updatedDiff: string = Diff.createPatch(
      modifyContext.getFilePath(requestArgs),
      currentContent,
      payload.newContent,
      'Current',
      'Proposed',
    );

    return {
      updatedParams,
      updatedDiff,
    };
  }
}
