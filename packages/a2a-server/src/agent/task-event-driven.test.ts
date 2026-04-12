/**
 * @license
 * Copyright 2026 Google LLC
 * SPDX-License-Identifier: Apache-2.0
 */
import {
  describe,
  it,
  expect,
  vi,
  beforeEach,
  afterEach,
  type Mock,
} from 'vitest';
import { Task } from './task.js';
import {
  type Config,
  MessageBusType,
  Scheduler,
  type MessageBus,
} from '@google/gemini-cli-core';
import {
  ApprovalMode,
  ToolConfirmationOutcome,
} from '@google/gemini-cli-protocol';
import { createMockConfig } from '../utils/testing_utils.js';
import type { ExecutionEventBus } from '@a2a-js/sdk/server';

type ToolCallUpdate = {
  request: {
    callId: string;
    name: string;
    args: Record<string, unknown>;
  };
  status: string;
  correlationId?: string;
  confirmationDetails?: {
    type: string;
    title: string;
    prompt: string;
  };
  liveOutput?: string;
  result?: unknown;
};

describe('Task Event-Driven Scheduler', () => {
  let mockConfig: Config;
  let mockEventBus: ExecutionEventBus;
  let messageBus: MessageBus;
  const createdTasks: Task[] = [];

  const createTask = (config: Config = mockConfig) => {
    // @ts-expect-error - Calling private constructor
    const task = new Task('task-id', 'context-id', config, mockEventBus);
    createdTasks.push(task);
    return task;
  };

  const getToolCallsUpdateHandler = (bus: MessageBus) => {
    const handler = (bus.subscribe as Mock).mock.calls.find(
      (call: unknown[]) => call[0] === MessageBusType.TOOL_CALLS_UPDATE,
    )?.[1];

    if (!handler) {
      throw new Error('TOOL_CALLS_UPDATE handler not found');
    }

    return handler as (event: {
      type: MessageBusType.TOOL_CALLS_UPDATE;
      toolCalls: ToolCallUpdate[];
    }) => void;
  };

  const publishToolCallsUpdate = (
    bus: MessageBus,
    toolCalls: ToolCallUpdate[],
  ) => {
    getToolCallsUpdateHandler(bus)({
      type: MessageBusType.TOOL_CALLS_UPDATE,
      toolCalls,
    });
  };

  const createToolCallUpdate = ({
    callId,
    name = 'ls',
    args = {},
    status,
    correlationId,
    confirmationDetails,
    liveOutput,
    result,
  }: {
    callId: string;
    name?: string;
    args?: Record<string, unknown>;
    status: string;
    correlationId?: string;
    confirmationDetails?: ToolCallUpdate['confirmationDetails'];
    liveOutput?: string;
    result?: unknown;
  }): ToolCallUpdate => ({
    request: { callId, name, args },
    status,
    ...(correlationId ? { correlationId } : {}),
    ...(confirmationDetails ? { confirmationDetails } : {}),
    ...(liveOutput ? { liveOutput } : {}),
    ...(result !== undefined ? { result } : {}),
  });

  const createInfoConfirmationDetails = (
    title = 'test',
    prompt = 'test',
  ): NonNullable<ToolCallUpdate['confirmationDetails']> => ({
    type: 'info',
    title,
    prompt,
  });

  const createMcpConfirmationDetails = (
    prompt = 'test_mcp',
  ): NonNullable<ToolCallUpdate['confirmationDetails']> => ({
    type: 'mcp',
    title: 'MCP Server Operation',
    prompt,
  });

  const handleToolConfirmationPart = async (
    task: Task,
    data: { callId: string; outcome: string },
  ) =>
    (
      task as unknown as {
        _handleToolConfirmationPart: (part: unknown) => Promise<boolean>;
      }
    )._handleToolConfirmationPart({
      kind: 'data',
      data,
    });

  const expectToolConfirmationResponse = (
    bus: MessageBus,
    expected: {
      correlationId: string;
      confirmed: boolean;
      outcome?: ToolConfirmationOutcome;
      payload?: unknown;
    },
  ) => {
    expect(bus.publish).toHaveBeenCalledWith(
      expect.objectContaining({
        type: MessageBusType.TOOL_CONFIRMATION_RESPONSE,
        correlationId: expected.correlationId,
        confirmed: expected.confirmed,
        ...('outcome' in expected ? { outcome: expected.outcome } : {}),
        ...('payload' in expected ? { payload: expected.payload } : {}),
      }),
    );
  };

  beforeEach(() => {
    vi.clearAllMocks();
    mockConfig = createMockConfig({
      isEventDrivenSchedulerEnabled: () => true,
    }) as Config;
    messageBus = mockConfig.messageBus;
    mockEventBus = {
      publish: vi.fn(),
      on: vi.fn(),
      off: vi.fn(),
      once: vi.fn(),
      removeAllListeners: vi.fn(),
      finished: vi.fn(),
    };
  });

  afterEach(() => {
    for (const task of createdTasks.splice(0)) {
      task.dispose();
    }
  });

  it('should instantiate Scheduler when enabled', () => {
    const task = createTask();
    expect(task.scheduler).toBeInstanceOf(Scheduler);
  });

  it('should subscribe to TOOL_CALLS_UPDATE and map status changes', async () => {
    createTask();

    publishToolCallsUpdate(messageBus, [
      createToolCallUpdate({
        callId: '1',
        status: 'executing',
      }),
    ]);

    expect(mockEventBus.publish).toHaveBeenCalledWith(
      expect.objectContaining({
        status: expect.objectContaining({
          state: 'submitted', // initial task state
        }),
        metadata: expect.objectContaining({
          coderAgent: expect.objectContaining({
            kind: 'tool-call-update',
          }),
        }),
      }),
    );
  });

  it('should handle tool confirmations by publishing to MessageBus', async () => {
    const task = createTask();

    publishToolCallsUpdate(messageBus, [
      createToolCallUpdate({
        callId: '1',
        status: 'awaiting_approval',
        correlationId: 'corr-1',
        confirmationDetails: createInfoConfirmationDetails(),
      }),
    ]);

    const handled = await handleToolConfirmationPart(task, {
      callId: '1',
      outcome: 'proceed_once',
    });
    expect(handled).toBe(true);

    expectToolConfirmationResponse(messageBus, {
      correlationId: 'corr-1',
      confirmed: true,
      outcome: ToolConfirmationOutcome.ProceedOnce,
    });
  });

  it('should handle Rejection (Cancel) and Modification (ModifyWithEditor)', async () => {
    const task = createTask();

    publishToolCallsUpdate(messageBus, [
      createToolCallUpdate({
        callId: '1',
        status: 'awaiting_approval',
        correlationId: 'corr-1',
        confirmationDetails: createInfoConfirmationDetails(),
      }),
    ]);

    // Simulate Rejection (Cancel)
    const handled = await handleToolConfirmationPart(task, {
      callId: '1',
      outcome: 'cancel',
    });
    expect(handled).toBe(true);
    expectToolConfirmationResponse(messageBus, {
      correlationId: 'corr-1',
      confirmed: false,
    });

    publishToolCallsUpdate(messageBus, [
      createToolCallUpdate({
        callId: '2',
        status: 'awaiting_approval',
        correlationId: 'corr-2',
        confirmationDetails: createInfoConfirmationDetails(),
      }),
    ]);

    // Simulate ModifyWithEditor
    const handled2 = await handleToolConfirmationPart(task, {
      callId: '2',
      outcome: 'modify_with_editor',
    });
    expect(handled2).toBe(true);
    expectToolConfirmationResponse(messageBus, {
      correlationId: 'corr-2',
      confirmed: false,
      outcome: ToolConfirmationOutcome.ModifyWithEditor,
      payload: undefined,
    });
  });

  it('should handle MCP Server tool operations correctly', async () => {
    const task = createTask();

    publishToolCallsUpdate(messageBus, [
      createToolCallUpdate({
        callId: '1',
        name: 'call_mcp_tool',
        status: 'awaiting_approval',
        correlationId: 'corr-mcp-1',
        confirmationDetails: createMcpConfirmationDetails(),
      }),
    ]);

    const handled = await handleToolConfirmationPart(task, {
      callId: '1',
      outcome: 'proceed_once',
    });
    expect(handled).toBe(true);
    expectToolConfirmationResponse(messageBus, {
      correlationId: 'corr-mcp-1',
      confirmed: true,
      outcome: ToolConfirmationOutcome.ProceedOnce,
    });
  });

  it('should handle MCP Server tool ProceedAlwaysServer outcome', async () => {
    const task = createTask();

    publishToolCallsUpdate(messageBus, [
      createToolCallUpdate({
        callId: '1',
        name: 'call_mcp_tool',
        status: 'awaiting_approval',
        correlationId: 'corr-mcp-2',
        confirmationDetails: createMcpConfirmationDetails(),
      }),
    ]);

    const handled = await handleToolConfirmationPart(task, {
      callId: '1',
      outcome: 'proceed_always_server',
    });
    expect(handled).toBe(true);
    expectToolConfirmationResponse(messageBus, {
      correlationId: 'corr-mcp-2',
      confirmed: true,
      outcome: ToolConfirmationOutcome.ProceedAlwaysServer,
    });
  });

  it('should handle MCP Server tool ProceedAlwaysTool outcome', async () => {
    const task = createTask();

    publishToolCallsUpdate(messageBus, [
      createToolCallUpdate({
        callId: '1',
        name: 'call_mcp_tool',
        status: 'awaiting_approval',
        correlationId: 'corr-mcp-3',
        confirmationDetails: createMcpConfirmationDetails(),
      }),
    ]);

    const handled = await handleToolConfirmationPart(task, {
      callId: '1',
      outcome: 'proceed_always_tool',
    });
    expect(handled).toBe(true);
    expectToolConfirmationResponse(messageBus, {
      correlationId: 'corr-mcp-3',
      confirmed: true,
      outcome: ToolConfirmationOutcome.ProceedAlwaysTool,
    });
  });

  it('should handle MCP Server tool ProceedAlwaysAndSave outcome', async () => {
    const task = createTask();

    publishToolCallsUpdate(messageBus, [
      createToolCallUpdate({
        callId: '1',
        name: 'call_mcp_tool',
        status: 'awaiting_approval',
        correlationId: 'corr-mcp-4',
        confirmationDetails: createMcpConfirmationDetails(),
      }),
    ]);

    const handled = await handleToolConfirmationPart(task, {
      callId: '1',
      outcome: 'proceed_always_and_save',
    });
    expect(handled).toBe(true);
    expectToolConfirmationResponse(messageBus, {
      correlationId: 'corr-mcp-4',
      confirmed: true,
      outcome: ToolConfirmationOutcome.ProceedAlwaysAndSave,
    });
  });

  it('should execute without confirmation in YOLO mode and not transition to input-required', async () => {
    // Enable YOLO mode
    const yoloConfig = createMockConfig({
      isEventDrivenSchedulerEnabled: () => true,
      getApprovalMode: () => ApprovalMode.YOLO,
    }) as Config;
    const yoloMessageBus = yoloConfig.messageBus;

    const task = createTask(yoloConfig);
    task.setTaskStateAndPublishUpdate = vi.fn();

    publishToolCallsUpdate(yoloMessageBus, [
      createToolCallUpdate({
        callId: '1',
        status: 'awaiting_approval',
        correlationId: 'corr-1',
        confirmationDetails: createInfoConfirmationDetails(),
      }),
    ]);

    // Should NOT auto-publish ProceedOnce anymore, because PolicyEngine handles it directly
    expect(yoloMessageBus.publish).not.toHaveBeenCalledWith(
      expect.objectContaining({
        type: MessageBusType.TOOL_CONFIRMATION_RESPONSE,
      }),
    );

    // Should NOT transition to input-required since it was auto-approved
    expect(task.setTaskStateAndPublishUpdate).not.toHaveBeenCalledWith(
      'input-required',
      expect.anything(),
      undefined,
      undefined,
      true,
    );
  });

  it('should handle output updates via the message bus', async () => {
    createTask();

    publishToolCallsUpdate(messageBus, [
      createToolCallUpdate({
        callId: '1',
        status: 'executing',
        liveOutput: 'chunk1',
      }),
    ]);

    // Should publish artifact update for output
    expect(mockEventBus.publish).toHaveBeenCalledWith(
      expect.objectContaining({
        kind: 'artifact-update',
        artifact: expect.objectContaining({
          artifactId: 'tool-1-output',
          parts: [{ kind: 'text', text: 'chunk1' }],
        }),
      }),
    );
  });

  it('should complete artifact creation without hanging', async () => {
    const task = createTask();

    const toolCallId = 'create-file-123';
    task['_registerToolCall'](toolCallId, 'executing');

    publishToolCallsUpdate(messageBus, [
      createToolCallUpdate({
        callId: toolCallId,
        name: 'writeFile',
        args: { path: 'test.sh' },
        status: 'success',
        result: { ok: true },
      }),
    ]);

    // The tool should be complete and registered appropriately, eventually
    // triggering the toolCompletionPromise resolution when all clear.
    const internalTask = task as unknown as {
      completedToolCalls: unknown[];
      pendingToolCalls: Map<string, string>;
    };
    expect(internalTask.completedToolCalls.length).toBe(1);
    expect(internalTask.pendingToolCalls.size).toBe(0);
  });

  it('should preserve messageId across multiple text chunks to prevent UI duplication', async () => {
    const task = createTask();

    // Initialize the ID for the first turn (happens internally upon LLM stream)
    task.currentAgentMessageId = 'test-id-123';

    // Simulate sending multiple text chunks
    task._sendTextContent('chunk 1');
    task._sendTextContent('chunk 2');

    // Both text contents should have been published with the same messageId
    const textCalls = (mockEventBus.publish as Mock).mock.calls.filter(
      (call) => call[0].status?.message?.kind === 'message',
    );
    expect(textCalls.length).toBe(2);
    expect(textCalls[0][0].status.message.messageId).toBe('test-id-123');
    expect(textCalls[1][0].status.message.messageId).toBe('test-id-123');

    // Simulate starting a new turn by calling getAndClearCompletedTools
    // (which precedes sendCompletedToolsToLlm where a new ID is minted)
    task.getAndClearCompletedTools();

    // sendCompletedToolsToLlm internally rolls the ID forward.
    // Simulate what sendCompletedToolsToLlm does:
    const internalTask = task as unknown as {
      setTaskStateAndPublishUpdate: (state: string, change: unknown) => void;
    };
    internalTask.setTaskStateAndPublishUpdate('working', {});

    // Simulate what sendCompletedToolsToLlm does: generate a new UUID for the next turn
    task.currentAgentMessageId = 'test-id-456';

    task._sendTextContent('chunk 3');

    const secondTurnCalls = (mockEventBus.publish as Mock).mock.calls.filter(
      (call) => call[0].status?.message?.messageId === 'test-id-456',
    );
    expect(secondTurnCalls.length).toBe(1);
    expect(secondTurnCalls[0][0].status.message.parts[0].text).toBe('chunk 3');
  });

  it('should handle parallel tool calls correctly', async () => {
    const task = createTask();

    const toolCall1 = createToolCallUpdate({
      callId: '1',
      status: 'awaiting_approval',
      correlationId: 'corr-1',
      confirmationDetails: createInfoConfirmationDetails('test 1', 'test 1'),
    });

    const toolCall2 = createToolCallUpdate({
      callId: '2',
      name: 'pwd',
      status: 'awaiting_approval',
      correlationId: 'corr-2',
      confirmationDetails: createInfoConfirmationDetails('test 2', 'test 2'),
    });

    publishToolCallsUpdate(messageBus, [toolCall1, toolCall2]);

    // Confirm first tool call
    const handled1 = await handleToolConfirmationPart(task, {
      callId: '1',
      outcome: 'proceed_once',
    });
    expect(handled1).toBe(true);
    expectToolConfirmationResponse(messageBus, {
      correlationId: 'corr-1',
      confirmed: true,
    });

    // Confirm second tool call
    const handled2 = await handleToolConfirmationPart(task, {
      callId: '2',
      outcome: 'cancel',
    });
    expect(handled2).toBe(true);
    expectToolConfirmationResponse(messageBus, {
      correlationId: 'corr-2',
      confirmed: false,
    });
  });

  it('should wait for executing tools before transitioning to input-required state', async () => {
    const task = createTask();

    task.setTaskStateAndPublishUpdate = vi.fn();

    // Register tool 1 as executing
    task['_registerToolCall']('1', 'executing');

    const toolCall1 = createToolCallUpdate({
      callId: '1',
      status: 'executing',
    });

    const toolCall2 = createToolCallUpdate({
      callId: '2',
      name: 'pwd',
      status: 'awaiting_approval',
      correlationId: 'corr-2',
      confirmationDetails: createInfoConfirmationDetails('test 2', 'test 2'),
    });

    publishToolCallsUpdate(messageBus, [toolCall1, toolCall2]);

    // Should NOT transition to input-required yet
    expect(task.setTaskStateAndPublishUpdate).not.toHaveBeenCalledWith(
      'input-required',
      expect.anything(),
      undefined,
      undefined,
      true,
    );

    // Complete tool 1
    const toolCall1Complete = {
      ...toolCall1,
      status: 'success',
      result: { ok: true },
    };

    publishToolCallsUpdate(messageBus, [toolCall1Complete, toolCall2]);

    // Now it should transition
    expect(task.setTaskStateAndPublishUpdate).toHaveBeenCalledWith(
      'input-required',
      expect.anything(),
      undefined,
      undefined,
      true,
    );
  });

  it('should ignore confirmations for unknown tool calls', async () => {
    const task = createTask();

    const handled = await handleToolConfirmationPart(task, {
      callId: 'unknown-id',
      outcome: 'proceed_once',
    });

    // Should return false for unhandled tool call
    expect(handled).toBe(false);

    // Should not publish anything to the message bus
    expect(messageBus.publish).not.toHaveBeenCalled();
  });
});
