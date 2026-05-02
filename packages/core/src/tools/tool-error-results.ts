/**
 * @license
 * Copyright 2026 Google LLC
 * SPDX-License-Identifier: Apache-2.0
 */

import type { ToolResult } from '../protocol/tool-results.js';
import { ToolErrorType } from './tool-error.js';

export function buildInvalidToolParamsResult(errorMessage: string): ToolResult {
  return {
    llmContent: `Error: Invalid parameters provided. Reason: ${errorMessage}`,
    returnDisplay: errorMessage,
    error: {
      message: errorMessage,
      type: ToolErrorType.INVALID_TOOL_PARAMS,
    },
  };
}

export function buildExecutionFailedResult(errorMessage: string): ToolResult {
  return {
    llmContent: `Error: Tool call execution failed. Reason: ${errorMessage}`,
    returnDisplay: errorMessage,
    error: {
      message: errorMessage,
      type: ToolErrorType.EXECUTION_FAILED,
    },
  };
}
