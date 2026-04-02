/**
 * @license
 * Copyright 2026 Google LLC
 * SPDX-License-Identifier: Apache-2.0
 */

import type { AnyDeclarativeTool } from '../protocol/tool-declarative-contract.js';

export interface ModifyContext<ToolParams> {
  getFilePath: (params: ToolParams) => string;
  getCurrentContent: (params: ToolParams) => Promise<string>;
  getProposedContent: (params: ToolParams) => Promise<string>;
  createUpdatedParams: (
    oldContent: string,
    modifiedProposedContent: string,
    originalParams: ToolParams,
  ) => ToolParams;
}

export interface SchedulerModifiableTool<TParams extends object>
  extends AnyDeclarativeTool {
  getModifyContext(abortSignal: AbortSignal): ModifyContext<TParams>;
}

export function isSchedulerModifiableTool(
  tool: AnyDeclarativeTool,
): tool is SchedulerModifiableTool<Record<string, unknown>> {
  return 'getModifyContext' in tool;
}
