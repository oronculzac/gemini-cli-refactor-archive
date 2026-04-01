/**
 * @license
 * Copyright 2026 Google LLC
 * SPDX-License-Identifier: Apache-2.0
 */

import type { ToolLocation } from './tool-contracts.js';
import type { ToolCallConfirmationDetails } from './tool-confirmation-details.js';
import type { ToolConfirmationOutcome } from './tool-confirmation-outcome.js';
import type {
  ForcedToolDecision,
  PolicyUpdateOptions,
} from './tool-policy-contracts.js';
import type { ToolLiveOutput, ToolResult } from './tool-results.js';

/**
 * Represents a validated and ready-to-execute tool call.
 * An instance of this is created by a tool builder.
 *
 * The execute options type is intentionally generic so non-tools consumers can
 * depend on the invocation contract without importing tools runtime details.
 */
export interface ToolInvocation<
  TParams extends object,
  TResult extends ToolResult,
  TExecuteOptions = unknown,
> {
  /**
   * The validated parameters for this specific invocation.
   */
  params: TParams;

  /**
   * Gets a pre-execution description of the tool operation.
   */
  getDescription(): string;

  /**
   * Gets a clean title for display in the UI.
   */
  getDisplayTitle?(): string;

  /**
   * Gets conversational explanation or secondary metadata.
   */
  getExplanation?(): string;

  /**
   * Determines what file system paths the tool will affect.
   */
  toolLocations(): ToolLocation[];

  /**
   * Checks if the tool call should be confirmed by the user before execution.
   */
  shouldConfirmExecute(
    abortSignal: AbortSignal,
    forcedDecision?: ForcedToolDecision,
  ): Promise<ToolCallConfirmationDetails | false>;

  /**
   * Executes the tool with the validated parameters.
   */
  execute(
    signal: AbortSignal,
    updateOutput?: (output: ToolLiveOutput) => void,
    options?: TExecuteOptions,
  ): Promise<TResult>;

  /**
   * Returns tool-specific options for policy updates.
   */
  getPolicyUpdateOptions?(
    outcome: ToolConfirmationOutcome,
  ): PolicyUpdateOptions | undefined;
}

/**
 * A tool invocation where the specific parameter and result types are not known.
 */
export type AnyToolInvocation = ToolInvocation<object, ToolResult>;
