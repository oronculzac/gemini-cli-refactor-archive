/**
 * @license
 * Copyright 2026 Google LLC
 * SPDX-License-Identifier: Apache-2.0
 */

import type { Config } from '../config/config.js';
import type { AgentLoopContext } from '../config/agent-loop-context.js';
import { Scheduler, type SchedulerOptions } from '../scheduler/scheduler.js';
import type {
  ToolCallRequestInfo,
  CompletedToolCall,
} from '../scheduler/types.js';
import type { ToolRegistry } from '../tools/tool-registry.js';
import type { PromptRegistry } from '../prompts/prompt-registry.js';
import type { ResourceRegistry } from '../resources/resource-registry.js';
import type { EditorType } from '../utils/editor-common.js';

/**
 * Options for scheduling agent tools.
 */
export interface AgentSchedulingOptions {
  /** The unique ID for this agent's scheduler. */
  schedulerId: string;
  /** The name of the subagent. */
  subagent?: string;
  /** The ID of the tool call that invoked this agent. */
  parentCallId?: string;
  /** The tool registry specific to this agent. */
  toolRegistry: ToolRegistry;
  /** The prompt registry specific to this agent. */
  promptRegistry?: PromptRegistry;
  /** The resource registry specific to this agent. */
  resourceRegistry?: ResourceRegistry;
  /** AbortSignal for cancellation. */
  signal: AbortSignal;
  /** Optional function to get the preferred editor for tool modifications. */
  getPreferredEditor?: () => EditorType | undefined;
  /** Optional function to be notified when the scheduler is waiting for user confirmation. */
  onWaitingForConfirmation?: (waiting: boolean) => void;
}

function createAgentSchedulerContext(
  config: Config,
  options: AgentSchedulingOptions,
): AgentLoopContext {
  return {
    config,
    promptId: config.promptId,
    toolRegistry: options.toolRegistry,
    promptRegistry: options.promptRegistry ?? config.getPromptRegistry(),
    resourceRegistry: options.resourceRegistry ?? config.getResourceRegistry(),
    messageBus: options.toolRegistry.messageBus,
    geminiClient: config.geminiClient,
    sandboxManager: config.sandboxManager,
  };
}

function createSchedulerOptions(
  context: AgentLoopContext,
  options: AgentSchedulingOptions,
): SchedulerOptions {
  return {
    context,
    messageBus: options.toolRegistry.messageBus,
    getPreferredEditor: options.getPreferredEditor ?? (() => undefined),
    schedulerId: options.schedulerId,
    subagent: options.subagent,
    parentCallId: options.parentCallId,
    onWaitingForConfirmation: options.onWaitingForConfirmation,
  };
}

/**
 * Schedules a batch of tool calls for an agent using the new event-driven Scheduler.
 *
 * @param config The global runtime configuration.
 * @param requests The list of tool call requests from the agent.
 * @param options Scheduling options including registry and IDs.
 * @returns A promise that resolves to the completed tool calls.
 */
export async function scheduleAgentTools(
  config: Config,
  requests: ToolCallRequestInfo[],
  options: AgentSchedulingOptions,
): Promise<CompletedToolCall[]> {
  const schedulerContext = createAgentSchedulerContext(config, options);
  const scheduler = new Scheduler(
    createSchedulerOptions(schedulerContext, options),
  );

  return scheduler.schedule(requests, options.signal);
}
