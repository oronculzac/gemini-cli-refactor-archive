/**
 * @license
 * Copyright 2025 Google LLC
 * SPDX-License-Identifier: Apache-2.0
 */

import { BaseDeclarativeTool, BaseToolInvocation } from '../tools/tools.js';
import { Kind } from '../protocol/tool-contracts.js';
import type { ToolInvocation } from '../protocol/tool-invocation.js';
import type { ToolLiveOutput, ToolResult } from '../protocol/tool-results.js';

import { type AgentLoopContext } from '../config/agent-loop-context.js';
import type {
  AgentDefinition,
  AgentInputs,
  LocalAgentDefinition,
} from './types.js';
import { RemoteAgentInvocation } from './remote-invocation.js';
import { BROWSER_AGENT_NAME } from './browser/browserAgentDefinition.js';
import type { MessageBus } from '../confirmation-bus/message-bus.js';

const INPUT_PREVIEW_MAX_LENGTH = 50;
const DESCRIPTION_MAX_LENGTH = 200;
const BROWSER_AGENT_INVOCATION_MODULE_PATH = [
  './browser',
  'browserAgentInvocation.js',
].join('/');
const LOCAL_SUBAGENT_INVOCATION_MODULE_PATH = './local-invocation.js';

type ToolInvocationConstructor = new (
  context: AgentLoopContext,
  params: AgentInputs,
  messageBus: MessageBus,
  toolName?: string,
  toolDisplayName?: string,
) => ToolInvocation<AgentInputs, ToolResult>;

type BrowserAgentInvocationConstructor = new (
  context: AgentLoopContext,
  params: AgentInputs,
  messageBus: MessageBus,
  toolName?: string,
  toolDisplayName?: string,
) => ToolInvocation<AgentInputs, ToolResult>;

type LocalSubagentInvocationConstructor = new (
  definition: LocalAgentDefinition,
  context: AgentLoopContext,
  params: AgentInputs,
  messageBus: MessageBus,
  toolName?: string,
  toolDisplayName?: string,
) => ToolInvocation<AgentInputs, ToolResult>;

async function loadBrowserAgentInvocation(): Promise<BrowserAgentInvocationConstructor> {
  // Keep this runtime-only edge out of the static import graph. The browser
  // invocation still owns MCP setup and cleanup when the browser agent runs.
  const module: unknown = await import(BROWSER_AGENT_INVOCATION_MODULE_PATH);
  if (
    typeof module !== 'object' ||
    module === null ||
    !('BrowserAgentInvocation' in module) ||
    !isBrowserAgentInvocationConstructor(module.BrowserAgentInvocation)
  ) {
    throw new Error('Failed to load browser agent invocation.');
  }
  return module.BrowserAgentInvocation;
}

let localSubagentInvocationModule:
  | Promise<LocalSubagentInvocationConstructor>
  | undefined;

async function loadLocalSubagentInvocation(): Promise<LocalSubagentInvocationConstructor> {
  // Keep this runtime-only edge out of the static import graph for local subagent
  // invocation while preserving existing local invocation behavior.
  if (!localSubagentInvocationModule) {
    localSubagentInvocationModule = import(
      LOCAL_SUBAGENT_INVOCATION_MODULE_PATH
    ).then((module: LocalSubagentInvocationModule) => {
      if (
        typeof module !== 'object' ||
        module === null ||
        !('LocalSubagentInvocation' in module) ||
        !isLocalSubagentInvocationConstructor(module.LocalSubagentInvocation)
      ) {
        throw new Error('Failed to load local subagent invocation.');
      }
      return module.LocalSubagentInvocation;
    });
  }
  return localSubagentInvocationModule;
}

function isToolInvocationConstructor(
  value: unknown,
): value is ToolInvocationConstructor {
  return typeof value === 'function';
}

function isBrowserAgentInvocationConstructor(
  value: unknown,
): value is BrowserAgentInvocationConstructor {
  return isToolInvocationConstructor(value);
}

function isLocalSubagentInvocationConstructor(
  value: unknown,
): value is LocalSubagentInvocationConstructor {
  return isToolInvocationConstructor(value);
}

type LocalSubagentInvocationModule = {
  LocalSubagentInvocation?: unknown;
};

class LazyBrowserAgentInvocation extends BaseToolInvocation<
  AgentInputs,
  ToolResult,
  MessageBus
> {
  constructor(
    private readonly context: AgentLoopContext,
    params: AgentInputs,
    messageBus: MessageBus,
    _toolName?: string,
    _toolDisplayName?: string,
  ) {
    const resolvedName = _toolName ?? BROWSER_AGENT_NAME;
    super(
      params,
      messageBus,
      resolvedName,
      _toolDisplayName ?? 'Browser Agent',
    );
  }

  getDescription(): string {
    const inputSummary = Object.entries(this.params)
      .map(
        ([key, value]) =>
          `${key}: ${String(value).slice(0, INPUT_PREVIEW_MAX_LENGTH)}`,
      )
      .join(', ');

    const description = `Running browser agent with inputs: { ${inputSummary} }`;
    return description.slice(0, DESCRIPTION_MAX_LENGTH);
  }

  async execute(
    signal: AbortSignal,
    updateOutput?: (output: ToolLiveOutput) => void,
  ): Promise<ToolResult> {
    const BrowserAgentInvocation = await loadBrowserAgentInvocation();
    const invocation = new BrowserAgentInvocation(
      this.context,
      this.params,
      this.messageBus,
      this._toolName,
      this._toolDisplayName,
    );
    return invocation.execute(signal, updateOutput);
  }
}

class LazyLocalSubagentInvocation extends BaseToolInvocation<
  AgentInputs,
  ToolResult,
  MessageBus
> {
  constructor(
    private readonly definition: LocalAgentDefinition,
    private readonly context: AgentLoopContext,
    params: AgentInputs,
    messageBus: MessageBus,
    _toolName?: string,
    _toolDisplayName?: string,
  ) {
    super(
      params,
      messageBus,
      _toolName ?? definition.name,
      _toolDisplayName ?? definition.displayName,
    );
  }

  getDescription(): string {
    const inputSummary = Object.entries(this.params)
      .map(
        ([key, value]) =>
          `${key}: ${String(value).slice(0, INPUT_PREVIEW_MAX_LENGTH)}`,
      )
      .join(', ');

    const description = `Running subagent '${this.definition.name}' with inputs: { ${inputSummary} }`;
    return description.slice(0, DESCRIPTION_MAX_LENGTH);
  }

  async execute(
    signal: AbortSignal,
    updateOutput?: (output: ToolLiveOutput) => void,
  ): Promise<ToolResult> {
    const LocalSubagentInvocation = await loadLocalSubagentInvocation();
    const invocation = new LocalSubagentInvocation(
      this.definition,
      this.context,
      this.params,
      this.messageBus,
      this._toolName,
      this._toolDisplayName,
    );
    return invocation.execute(signal, updateOutput);
  }
}

/**
 * A tool wrapper that dynamically exposes a subagent as a standard,
 * strongly-typed `DeclarativeTool`.
 */
export class SubagentToolWrapper extends BaseDeclarativeTool<
  AgentInputs,
  ToolResult
> {
  /**
   * Constructs the tool wrapper.
   *
   * The constructor dynamically generates the JSON schema for the tool's
   * parameters based on the subagent's input configuration.
   *
   * @param definition The `AgentDefinition` of the subagent to wrap.
   * @param context The execution context.
   * @param messageBus Optional message bus for policy enforcement.
   */
  constructor(
    private readonly definition: AgentDefinition,
    private readonly context: AgentLoopContext,
    messageBus: MessageBus,
  ) {
    super(
      definition.name,
      definition.displayName ?? definition.name,
      definition.description,
      Kind.Agent,
      definition.inputConfig.inputSchema,
      messageBus,
      /* isOutputMarkdown */ true,
      /* canUpdateOutput */ true,
    );
  }

  /**
   * Creates an invocation instance for executing the subagent.
   *
   * This method is called by the tool framework when the parent agent decides
   * to use this tool.
   *
   * @param params The validated input parameters from the parent agent's call.
   * @returns A `ToolInvocation` instance ready for execution.
   */
  protected createInvocation(
    params: AgentInputs,
    messageBus: MessageBus,
    _toolName?: string,
    _toolDisplayName?: string,
  ): ToolInvocation<AgentInputs, ToolResult> {
    const definition = this.definition;
    const effectiveMessageBus = messageBus;

    if (definition.kind === 'remote') {
      return new RemoteAgentInvocation(
        definition,
        this.context,
        params,
        effectiveMessageBus,
        _toolName,
        _toolDisplayName,
      );
    }

    // Special handling for browser agent - needs async MCP setup
    if (definition.name === BROWSER_AGENT_NAME) {
      return new LazyBrowserAgentInvocation(
        this.context,
        params,
        effectiveMessageBus,
        _toolName,
        _toolDisplayName,
      );
    }

    return new LazyLocalSubagentInvocation(
      definition,
      this.context,
      params,
      effectiveMessageBus,
      _toolName,
      _toolDisplayName,
    );
  }
}
