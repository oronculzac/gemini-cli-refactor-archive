/**
 * @license
 * Copyright 2026 Google LLC
 * SPDX-License-Identifier: Apache-2.0
 */

import { randomUUID } from 'node:crypto';
import type { ShellExecutionConfig } from '../services/shellExecutionService.js';
import { type ToolLocation } from '../protocol/tool-contracts.js';
import type { ToolLiveOutput, ToolResult } from '../protocol/tool-results.js';
import type { ToolCallConfirmationDetails } from '../protocol/tool-confirmation-details.js';
import { ToolConfirmationOutcome } from '../protocol/tool-confirmation-outcome.js';
import type { ToolInvocation as ProtocolToolInvocation } from '../protocol/tool-invocation.js';
import type { ToolExecutionOptions } from '../protocol/tool-execution-options.js';
import {
  MessageBusType,
  type Message,
  type ToolConfirmationRequest,
  type ToolConfirmationResponse,
} from '../confirmation-bus/types.js';
import { ApprovalMode } from '../protocol/approval-mode.js';
import type {
  ForcedToolDecision,
  PolicyUpdateOptions,
} from '../protocol/tool-policy-contracts.js';
import { buildToolInvocationJson } from './tool-serialization.js';

/** Execution options used by tool invocations in this package. */
// eslint-disable-next-line @typescript-eslint/no-empty-object-type
export interface ExecuteOptions
  extends ToolExecutionOptions<ShellExecutionConfig> {}

/**
 * Tool runtime specialization of the protocol-level invocation contract.
 */
export type ToolInvocation<
  TParams extends object,
  TResult extends ToolResult,
> = ProtocolToolInvocation<TParams, TResult, ExecuteOptions>;

/**
 * Minimal message bus surface required by tool invocations.
 */
export interface ToolInvocationMessageBus {
  publish(message: Message): Promise<void> | void;
  subscribe<T extends Message>(
    type: T['type'],
    listener: (message: T) => void,
  ): void;
  unsubscribe<T extends Message>(
    type: T['type'],
    listener: (message: T) => void,
  ): void;
}

/**
 * A convenience base class for ToolInvocation.
 */
export abstract class BaseToolInvocation<
  TParams extends object,
  TResult extends ToolResult,
  TMessageBus extends ToolInvocationMessageBus = ToolInvocationMessageBus,
> implements ToolInvocation<TParams, TResult>
{
  constructor(
    readonly params: TParams,
    protected readonly messageBus: TMessageBus,
    readonly _toolName?: string,
    readonly _toolDisplayName?: string,
    readonly _serverName?: string,
    readonly _toolAnnotations?: Record<string, unknown>,
    readonly respectsAutoEdit: boolean = false,
    readonly getApprovalMode: () => ApprovalMode = () => ApprovalMode.DEFAULT,
  ) {}

  abstract getDescription(): string;

  getDisplayTitle(): string {
    return this.getDescription();
  }

  getExplanation(): string {
    return '';
  }

  toolLocations(): ToolLocation[] {
    return [];
  }

  async shouldConfirmExecute(
    abortSignal: AbortSignal,
    forcedDecision?: ForcedToolDecision,
  ): Promise<ToolCallConfirmationDetails | false> {
    if (
      this.respectsAutoEdit &&
      this.getApprovalMode() === ApprovalMode.AUTO_EDIT &&
      forcedDecision !== 'ask_user'
    ) {
      return false;
    }

    const decision =
      forcedDecision ?? (await this.getMessageBusDecision(abortSignal));
    if (decision === 'allow') {
      return false;
    }

    if (decision === 'deny') {
      throw new Error(
        `Tool execution for "${
          this._toolDisplayName || this._toolName
        }" denied by policy.`,
      );
    }

    if (decision === 'ask_user') {
      return this.getConfirmationDetails(abortSignal);
    }

    // Default to confirmation details if decision is unknown (should not happen with exhaustive policy)
    return this.getConfirmationDetails(abortSignal);
  }

  /**
   * Returns tool-specific options for policy updates.
   * Subclasses can override this to provide additional options like
   * commandPrefix (for shell) or mcpName (for MCP tools).
   */
  getPolicyUpdateOptions(
    _outcome: ToolConfirmationOutcome,
  ): PolicyUpdateOptions | undefined {
    return undefined;
  }

  /**
   * Helper method to publish a policy update when user selects
   * ProceedAlways or ProceedAlwaysAndSave.
   */
  protected async publishPolicyUpdate(
    outcome: ToolConfirmationOutcome,
  ): Promise<void> {
    if (
      outcome === ToolConfirmationOutcome.ProceedAlways ||
      outcome === ToolConfirmationOutcome.ProceedAlwaysAndSave
    ) {
      if (this._toolName) {
        const options = this.getPolicyUpdateOptions(outcome);
        void this.messageBus.publish({
          type: MessageBusType.UPDATE_POLICY,
          toolName: this._toolName,
          persist: outcome === ToolConfirmationOutcome.ProceedAlwaysAndSave,
          ...options,
        });
      }
    }
  }

  /**
   * Subclasses should override this method to provide custom confirmation UI
   * when the policy engine's decision is 'ask_user'.
   * The base implementation provides a generic confirmation prompt.
   */
  protected async getConfirmationDetails(
    _abortSignal: AbortSignal,
  ): Promise<ToolCallConfirmationDetails | false> {
    if (!this.messageBus) {
      return false;
    }

    const confirmationDetails: ToolCallConfirmationDetails = {
      type: 'info',
      title: `Confirm: ${this._toolDisplayName || this._toolName}`,
      prompt: this.getDescription(),
      onConfirm: async (_outcome: ToolConfirmationOutcome) => {
        // Policy updates are now handled centrally by the scheduler
      },
    };
    return confirmationDetails;
  }

  protected getMessageBusDecision(
    abortSignal: AbortSignal,
    forcedDecision?: ForcedToolDecision,
  ): Promise<ForcedToolDecision> {
    if (!this.messageBus || !this._toolName) {
      // If there's no message bus, we can't make a decision, so we allow.
      // The legacy confirmation flow will still apply if the tool needs it.
      return Promise.resolve('allow');
    }

    const correlationId = randomUUID();
    const request: ToolConfirmationRequest = {
      type: MessageBusType.TOOL_CONFIRMATION_REQUEST,
      correlationId,
      toolCall: {
        name: this._toolName,
        // eslint-disable-next-line @typescript-eslint/no-unsafe-type-assertion
        args: this.params as Record<string, unknown>,
      },
      serverName: this._serverName,
      toolAnnotations: this._toolAnnotations,
      forcedDecision,
    };

    return new Promise<ForcedToolDecision>((resolve) => {
      if (!this.messageBus) {
        resolve('allow');
        return;
      }

      let timeoutId: NodeJS.Timeout | null = null;
      let unsubscribe: (() => void) | null = null;

      const cleanup = () => {
        if (timeoutId) {
          clearTimeout(timeoutId);
          timeoutId = null;
        }
        if (unsubscribe) {
          unsubscribe();
          unsubscribe = null;
        }
        abortSignal.removeEventListener('abort', abortHandler);
      };

      const abortHandler = () => {
        cleanup();
        resolve('deny');
      };

      if (abortSignal.aborted) {
        resolve('deny');
        return;
      }

      const responseHandler = (response: ToolConfirmationResponse) => {
        if (response.correlationId === correlationId) {
          cleanup();
          if (response.requiresUserConfirmation) {
            resolve('ask_user');
          } else if (response.confirmed) {
            resolve('allow');
          } else {
            resolve('deny');
          }
        }
      };

      abortSignal.addEventListener('abort', abortHandler, { once: true });

      timeoutId = setTimeout(() => {
        cleanup();
        resolve('ask_user'); // Default to ask_user on timeout
      }, 30000);

      this.messageBus.subscribe(
        MessageBusType.TOOL_CONFIRMATION_RESPONSE,
        responseHandler,
      );
      unsubscribe = () => {
        this.messageBus?.unsubscribe(
          MessageBusType.TOOL_CONFIRMATION_RESPONSE,
          responseHandler,
        );
      };

      try {
        void this.messageBus.publish(request);
      } catch (_error) {
        cleanup();
        resolve('allow');
      }
    });
  }

  abstract execute(
    signal: AbortSignal,
    updateOutput?: (output: ToolLiveOutput) => void,
    options?: ExecuteOptions,
  ): Promise<TResult>;

  toJSON() {
    return buildToolInvocationJson(this.params);
  }
}

/**
 * A type alias for a tool invocation where the specific parameter and result types are not known.
 */
export type AnyToolInvocation = ToolInvocation<object, ToolResult>;
