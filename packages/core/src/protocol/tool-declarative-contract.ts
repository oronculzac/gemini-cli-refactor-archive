/**
 * @license
 * Copyright 2026 Google LLC
 * SPDX-License-Identifier: Apache-2.0
 */

import type { FunctionDeclaration } from '@google/genai';
import type { Kind } from './tool-contracts.js';
import type { ToolInvocation } from './tool-invocation.js';
import type { ToolLiveOutput, ToolResult } from './tool-results.js';

/**
 * Interface for a tool builder that validates parameters and creates invocations.
 */
export interface ToolBuilder<
  TParams extends object,
  TResult extends ToolResult,
> {
  name: string;
  displayName: string;
  description: string;
  kind: Kind;
  getSchema(modelId?: string): FunctionDeclaration;
  readonly schema: FunctionDeclaration;
  isOutputMarkdown: boolean;
  canUpdateOutput: boolean;
  isReadOnly: boolean;
  build(params: TParams): ToolInvocation<TParams, TResult>;
}

/**
 * Minimal declarative tool contract used outside the tools runtime.
 *
 * `clone` intentionally accepts `unknown` to keep this contract detached from
 * message-bus runtime wiring while still matching current tool implementations.
 */
export interface DeclarativeToolContract<
  TParams extends object,
  TResult extends ToolResult,
> extends ToolBuilder<TParams, TResult> {
  clone(messageBus?: unknown): DeclarativeToolContract<TParams, TResult>;
  readonly toolAnnotations?: Record<string, unknown>;
  buildAndExecute(
    params: TParams,
    signal: AbortSignal,
    updateOutput?: (output: ToolLiveOutput) => void,
    options?: unknown,
  ): Promise<TResult>;
}

/**
 * A declarative tool where the specific parameter and result types are not known.
 */
export type AnyDeclarativeTool = DeclarativeToolContract<object, ToolResult>;
