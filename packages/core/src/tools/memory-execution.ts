/**
 * @license
 * Copyright 2026 Google LLC
 * SPDX-License-Identifier: Apache-2.0
 */

import * as fs from 'node:fs/promises';
import * as path from 'node:path';

import type { ToolResult } from '../protocol/tool-results.js';
import { ToolErrorType } from './tool-error.js';
import { computeNewContent, readMemoryFileContent } from './memory-content.js';
import type { SaveMemoryParams } from './memory-runtime.js';

export interface ExecuteMemorySaveInput {
  params: SaveMemoryParams;
  memoryFilePath: string;
  proposedNewContent?: string;
}

export interface ExecuteMemorySaveResult {
  result: ToolResult;
  resolvedProposedNewContent?: string;
}

export async function executeMemorySave({
  params,
  memoryFilePath,
  proposedNewContent,
}: ExecuteMemorySaveInput): Promise<ExecuteMemorySaveResult> {
  const { fact, modified_by_user, modified_content } = params;

  const fallbackRecomputed =
    proposedNewContent === undefined &&
    (!modified_by_user || modified_content === undefined);
  let resolvedProposedNewContent = proposedNewContent;

  try {
    let contentToWrite: string;
    let successMessage: string;

    if (modified_by_user && modified_content !== undefined) {
      contentToWrite = modified_content;
      successMessage = `Okay, I've updated the memory file with your modifications.`;
    } else {
      if (resolvedProposedNewContent === undefined) {
        const currentContent = await readMemoryFileContent(memoryFilePath);
        resolvedProposedNewContent = computeNewContent(currentContent, fact);
      }
      contentToWrite = resolvedProposedNewContent;

      const sanitizedFact = fact.replace(/[\r\n]/g, ' ').trim();
      successMessage = `Okay, I've remembered that: "${sanitizedFact}"`;
    }

    await fs.mkdir(path.dirname(memoryFilePath), {
      recursive: true,
    });
    await fs.writeFile(memoryFilePath, contentToWrite, 'utf-8');

    const result: ToolResult = {
      llmContent: JSON.stringify({
        success: true,
        message: successMessage,
      }),
      returnDisplay: successMessage,
    };

    return fallbackRecomputed
      ? { result, resolvedProposedNewContent }
      : { result };
  } catch (error) {
    const errorMessage = error instanceof Error ? error.message : String(error);
    return {
      result: {
        llmContent: JSON.stringify({
          success: false,
          error: `Failed to save memory. Detail: ${errorMessage}`,
        }),
        returnDisplay: `Error saving memory: ${errorMessage}`,
        error: {
          message: errorMessage,
          type: ToolErrorType.MEMORY_TOOL_EXECUTION_ERROR,
        },
      },
      ...(fallbackRecomputed && resolvedProposedNewContent !== undefined
        ? { resolvedProposedNewContent }
        : {}),
    };
  }
}
