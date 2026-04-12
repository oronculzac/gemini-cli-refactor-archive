/**
 * @license
 * Copyright 2025 Google LLC
 * SPDX-License-Identifier: Apache-2.0
 */

import {
  GeminiEventType,
  type Config,
  type ToolCallConfirmationDetails,
} from '@google/gemini-cli-core';
import { ApprovalMode } from '@google/gemini-cli-protocol';
import type { TaskStatusUpdateEvent } from '@a2a-js/sdk';
import express from 'express';
import type { Server } from 'node:http';
import request from 'supertest';
import {
  afterAll,
  afterEach,
  beforeEach,
  beforeAll,
  describe,
  expect,
  it,
  vi,
} from 'vitest';
import { createApp, main } from './app.js';
import { commandRegistry } from '../commands/command-registry.js';
import {
  assertSingleToolLifecycleOrder,
  assertUniqueFinalEventIsLast,
  assertTaskCreationAndWorkingStatus,
  createStreamMessageRequest,
  createMockConfig,
  findCoderAgentEvent,
  findCoderAgentEventIndex,
  findToolCallEvent,
  findToolCallEventIndex,
  getStatusUpdates,
  getTraceId,
  streamToSSEEvents,
  toStatusUpdateSnapshot,
} from '../utils/testing_utils.js';
// Import MockTool from specific path to avoid vitest dependency in main core bundle
import { MockTool } from '@google/gemini-cli-core/src/test-utils/mock-tool.js';
import type { Command, CommandContext } from '../commands/types.js';

const mockToolConfirmationFn = async () =>
  ({}) as unknown as ToolCallConfirmationDetails;

const createMockToolRegistry = (tools: MockTool[] = []) => ({
  getTool: vi
    .fn()
    .mockImplementation((name: string) =>
      tools.find((tool) => tool.name === name),
    ),
  getAllToolNames: vi.fn().mockReturnValue(tools.map((tool) => tool.name)),
  getAllTools: vi.fn().mockReturnValue(tools),
  getToolsByServer: vi.fn().mockReturnValue([]),
});

// Mock the logger to avoid polluting test output
// Comment out to debug tests
vi.mock('../utils/logger.js', () => ({
  logger: { info: vi.fn(), warn: vi.fn(), error: vi.fn() },
}));

let config: Config;
const getToolRegistrySpy = vi.fn().mockReturnValue(createMockToolRegistry());
const getApprovalModeSpy = vi.fn();
const getShellExecutionConfigSpy = vi.fn();
const getExtensionsSpy = vi.fn();

vi.mock('../config/config.js', async () => {
  const actual = await vi.importActual('../config/config.js');
  return {
    ...actual,
    loadConfig: vi.fn().mockImplementation(async () => {
      const mockGeminiClient = {
        sendMessageStream: sendMessageStreamSpy,
        getUserTier: vi.fn().mockReturnValue('free'),
        initialize: vi.fn(),
        addHistory: vi.fn(),
      };
      const mockConfig = createMockConfig({
        geminiClient: mockGeminiClient as unknown as Config['geminiClient'],
        getToolRegistry: getToolRegistrySpy,
        getApprovalMode: getApprovalModeSpy,
        getShellExecutionConfig: getShellExecutionConfigSpy,
        getExtensions: getExtensionsSpy,
        getGeminiClient: vi.fn().mockReturnValue(mockGeminiClient),
      });
      config = mockConfig as Config;
      return config;
    }),
  };
});

// Mock the GeminiClient to avoid actual API calls
const sendMessageStreamSpy = vi.fn();
vi.mock('@google/gemini-cli-core', async () => {
  const actual = await vi.importActual('@google/gemini-cli-core');
  return {
    ...actual,
    GeminiClient: vi.fn().mockImplementation(() => ({
      sendMessageStream: sendMessageStreamSpy,
      getUserTier: vi.fn().mockReturnValue('free'),
      initialize: vi.fn(),
    })),
    performRestore: vi.fn(),
  };
});

describe('E2E Tests', () => {
  let app: express.Express;
  let server: Server;

  const createAsyncEventStream = (events: unknown[]) =>
    async function* () {
      yield* events;
    };

  const queueSendMessageStreamResponses = (...responses: unknown[][]) => {
    for (const response of responses) {
      sendMessageStreamSpy.mockImplementationOnce(
        createAsyncEventStream(response),
      );
    }
  };

  const setDefaultSendMessageStreamResponse = (response: unknown[] = []) => {
    sendMessageStreamSpy.mockImplementation(createAsyncEventStream(response));
  };

  const createToolCallRequestEvent = (
    callId: string,
    name: string,
    args: Record<string, unknown> = {},
  ) => ({
    type: GeminiEventType.ToolCallRequest,
    value: {
      callId,
      name,
      args,
    },
  });

  const setMockToolRegistry = (...tools: MockTool[]) => {
    getToolRegistrySpy.mockReturnValue(createMockToolRegistry(tools));
  };

  const setMockCommand = (command: Command | undefined) =>
    vi.spyOn(commandRegistry, 'get').mockReturnValue(command);

  const postExecuteCommand = (body: Record<string, unknown>) =>
    request(app)
      .post('/executeCommand')
      .send(body)
      .set('Content-Type', 'application/json');

  const postRootStreamMessage = async (message: string, messageId: string) => {
    const res = await request
      .agent(app)
      .post('/')
      .send(createStreamMessageRequest(message, messageId))
      .set('Content-Type', 'application/json')
      .expect(200);

    return streamToSSEEvents(res.text);
  };

  beforeAll(async () => {
    app = await createApp();
    server = app.listen(0); // Listen on a random available port
  });

  beforeEach(() => {
    sendMessageStreamSpy.mockReset();
    getToolRegistrySpy.mockReturnValue(createMockToolRegistry());
    getApprovalModeSpy.mockReturnValue(ApprovalMode.DEFAULT);
  });

  afterAll(
    () =>
      new Promise<void>((resolve) => {
        server.close(() => {
          resolve();
        });
      }),
  );

  afterEach(() => {
    vi.clearAllMocks();
  });

  it('should create a new task and stream status updates (text-content) via POST /', async () => {
    queueSendMessageStreamResponses([
      { type: 'content', value: 'Hello how are you?' },
    ]);

    const events = await postRootStreamMessage('hello', 'a2a-test-message');
    assertTaskCreationAndWorkingStatus(events);
    expect(sendMessageStreamSpy).toHaveBeenCalledOnce();

    const textContentEvent = findCoderAgentEvent(events, {
      kind: 'text-content',
    });
    expect(textContentEvent).toBeDefined();
    expect(textContentEvent?.status.state).toBe('working');
    expect(textContentEvent?.status.message?.parts).toMatchObject([
      { kind: 'text', text: 'Hello how are you?' },
    ]);

    const finalEvent = events[events.length - 1]
      .result as TaskStatusUpdateEvent;
    expect(finalEvent.kind).toBe('status-update');
    expect(finalEvent.status.state).toBe('input-required');
    expect(finalEvent.final).toBe(true);

    assertUniqueFinalEventIsLast(events);
  });

  it('should create a new task, schedule a tool call, and wait for approval', async () => {
    queueSendMessageStreamResponses([
      createToolCallRequestEvent('test-call-id', 'test-tool'),
    ]);
    setDefaultSendMessageStreamResponse();

    const mockTool = new MockTool({
      name: 'test-tool',
      shouldConfirmExecute: vi.fn(mockToolConfirmationFn),
    });

    setMockToolRegistry(mockTool);

    const events = await postRootStreamMessage(
      'run a tool',
      'a2a-tool-test-message',
    );
    assertTaskCreationAndWorkingStatus(events);
    expect(sendMessageStreamSpy).toHaveBeenCalledOnce();

    const stateChangeEvent = findCoderAgentEvent(events, {
      kind: 'state-change',
      state: 'working',
    });
    expect(stateChangeEvent).toBeDefined();

    const validatingEvent = findToolCallEvent(events, {
      kind: 'tool-call-update',
      status: 'validating',
      callId: 'test-call-id',
    });
    expect(validatingEvent).toBeDefined();
    expect(validatingEvent?.status.state).toBe('working');

    const approvalEvent = findToolCallEvent(events, {
      kind: 'tool-call-confirmation',
      status: 'awaiting_approval',
      callId: 'test-call-id',
    });
    expect(approvalEvent).toBeDefined();
    expect(approvalEvent?.status.state).toBe('working');

    const successEvent = findToolCallEvent(events, {
      status: 'success',
      callId: 'test-call-id',
    });
    expect(successEvent).toBeUndefined();

    assertUniqueFinalEventIsLast(events);
  });

  it('should handle multiple tool calls in a single turn', async () => {
    queueSendMessageStreamResponses([
      createToolCallRequestEvent('test-call-id-1', 'test-tool-1'),
      createToolCallRequestEvent('test-call-id-2', 'test-tool-2'),
    ]);
    setDefaultSendMessageStreamResponse();

    const mockTool1 = new MockTool({
      name: 'test-tool-1',
      displayName: 'Test Tool 1',
      shouldConfirmExecute: vi.fn(mockToolConfirmationFn),
    });
    const mockTool2 = new MockTool({
      name: 'test-tool-2',
      displayName: 'Test Tool 2',
      shouldConfirmExecute: vi.fn(mockToolConfirmationFn),
    });

    setMockToolRegistry(mockTool1, mockTool2);

    const events = await postRootStreamMessage(
      'run two tools',
      'a2a-multi-tool-test-message',
    );
    assertTaskCreationAndWorkingStatus(events);
    expect(sendMessageStreamSpy).toHaveBeenCalledOnce();

    const stateChangeIndex = findCoderAgentEventIndex(events, {
      kind: 'state-change',
      state: 'working',
    });
    const validatingIndex1 = findToolCallEventIndex(events, {
      kind: 'tool-call-update',
      status: 'validating',
      callId: 'test-call-id-1',
    });
    const validatingIndex2 = findToolCallEventIndex(events, {
      kind: 'tool-call-update',
      status: 'validating',
      callId: 'test-call-id-2',
    });
    const approvalIndex1 = findToolCallEventIndex(events, {
      kind: 'tool-call-confirmation',
      status: 'awaiting_approval',
      callId: 'test-call-id-1',
    });

    expect(stateChangeIndex).toBeGreaterThanOrEqual(0);
    expect(validatingIndex1).toBeGreaterThan(stateChangeIndex);
    expect(validatingIndex2).toBeGreaterThan(stateChangeIndex);
    expect(approvalIndex1).toBeGreaterThan(validatingIndex1);

    const approvalEvent2 = findToolCallEvent(events, {
      kind: 'tool-call-confirmation',
      status: 'awaiting_approval',
      callId: 'test-call-id-2',
    });
    expect(approvalEvent2).toBeUndefined();

    const executedEvent = findToolCallEvent(events, {
      kind: 'tool-call-update',
      status: ['scheduled', 'executing', 'success'],
    });
    expect(executedEvent).toBeUndefined();

    assertUniqueFinalEventIsLast(events);
  });

  it('should handle multiple tool calls sequentially in YOLO mode', async () => {
    // Set YOLO mode to auto-approve tools and test sequential execution.
    getApprovalModeSpy.mockReturnValue(ApprovalMode.YOLO);

    queueSendMessageStreamResponses([
      createToolCallRequestEvent('test-call-id-1', 'test-tool-1'),
      createToolCallRequestEvent('test-call-id-2', 'test-tool-2'),
    ]);
    setDefaultSendMessageStreamResponse([
      { type: 'content', value: 'All tools executed.' },
    ]);

    const mockTool1 = new MockTool({
      name: 'test-tool-1',
      displayName: 'Test Tool 1',
      shouldConfirmExecute: vi.fn(mockToolConfirmationFn),
      execute: vi
        .fn()
        .mockResolvedValue({ llmContent: 'tool 1 done', returnDisplay: '' }),
    });
    const mockTool2 = new MockTool({
      name: 'test-tool-2',
      displayName: 'Test Tool 2',
      shouldConfirmExecute: vi.fn(mockToolConfirmationFn),
      execute: vi
        .fn()
        .mockResolvedValue({ llmContent: 'tool 2 done', returnDisplay: '' }),
    });

    setMockToolRegistry(mockTool1, mockTool2);

    const events = await postRootStreamMessage(
      'run two tools',
      'a2a-multi-tool-test-message',
    );
    assertTaskCreationAndWorkingStatus(events);

    // --- Assert the sequential execution flow ---
    const eventStream = getStatusUpdates(events)
      .slice(1)
      .map(toStatusUpdateSnapshot);

    const expectedFlow = [
      // Initial state change
      { kind: 'state-change', status: undefined, callId: undefined },
      // Tool 1 Lifecycle
      {
        kind: 'tool-call-update',
        status: 'validating',
        callId: 'test-call-id-1',
      },
      {
        kind: 'tool-call-update',
        status: 'scheduled',
        callId: 'test-call-id-1',
      },
      {
        kind: 'tool-call-update',
        status: 'executing',
        callId: 'test-call-id-1',
      },
      {
        kind: 'tool-call-update',
        status: 'success',
        callId: 'test-call-id-1',
      },
      // Tool 2 Lifecycle
      {
        kind: 'tool-call-update',
        status: 'validating',
        callId: 'test-call-id-2',
      },
      {
        kind: 'tool-call-update',
        status: 'scheduled',
        callId: 'test-call-id-2',
      },
      {
        kind: 'tool-call-update',
        status: 'executing',
        callId: 'test-call-id-2',
      },
      {
        kind: 'tool-call-update',
        status: 'success',
        callId: 'test-call-id-2',
      },
      // Final updates
      { kind: 'state-change', status: undefined, callId: undefined },
      { kind: 'text-content', status: undefined, callId: undefined },
    ];

    // Use `toContainEqual` for flexibility if other events are interspersed.
    expect(eventStream).toEqual(expect.arrayContaining(expectedFlow));

    assertUniqueFinalEventIsLast(events);
  });

  it('should handle tool calls that do not require approval', async () => {
    queueSendMessageStreamResponses(
      [
        createToolCallRequestEvent(
          'test-call-id-no-approval',
          'test-tool-no-approval',
        ),
      ],
      [{ type: 'content', value: 'Tool executed successfully.' }],
    );

    const mockTool = new MockTool({
      name: 'test-tool-no-approval',
      displayName: 'Test Tool No Approval',
      execute: vi.fn().mockResolvedValue({
        llmContent: 'Tool executed successfully.',
        returnDisplay: 'Tool executed successfully.',
      }),
    });

    setMockToolRegistry(mockTool);

    const events = await postRootStreamMessage(
      'run a tool without approval',
      'a2a-no-approval-test-message',
    );
    assertTaskCreationAndWorkingStatus(events);
    expect(sendMessageStreamSpy).toHaveBeenCalledTimes(2);
    expect(mockTool.execute).toHaveBeenCalledOnce();

    const validatingIndex = findToolCallEventIndex(events, {
      kind: 'tool-call-update',
      status: 'validating',
      callId: 'test-call-id-no-approval',
    });
    const scheduledIndex = findToolCallEventIndex(events, {
      kind: 'tool-call-update',
      status: 'scheduled',
      callId: 'test-call-id-no-approval',
    });
    const executingIndex = findToolCallEventIndex(events, {
      kind: 'tool-call-update',
      status: 'executing',
      callId: 'test-call-id-no-approval',
    });
    const successIndex = findToolCallEventIndex(events, {
      kind: 'tool-call-update',
      status: 'success',
      callId: 'test-call-id-no-approval',
    });
    const textContentIndex = findCoderAgentEventIndex(events, {
      kind: 'text-content',
      text: 'Tool executed successfully.',
    });

    assertSingleToolLifecycleOrder({
      validatingIndex,
      scheduledIndex,
      executingIndex,
      successIndex,
      textContentIndex,
    });

    const approvalEvent = findToolCallEvent(events, {
      kind: 'tool-call-confirmation',
      callId: 'test-call-id-no-approval',
    });
    expect(approvalEvent).toBeUndefined();

    assertUniqueFinalEventIsLast(events);
  });

  it('should bypass tool approval in YOLO mode', async () => {
    queueSendMessageStreamResponses(
      [createToolCallRequestEvent('test-call-id-yolo', 'test-tool-yolo')],
      [{ type: 'content', value: 'Tool executed successfully.' }],
    );

    // Set approval mode to yolo
    getApprovalModeSpy.mockReturnValue(ApprovalMode.YOLO);

    const mockTool = new MockTool({
      name: 'test-tool-yolo',
      displayName: 'Test Tool YOLO',
      execute: vi.fn().mockResolvedValue({
        llmContent: 'Tool executed successfully.',
        returnDisplay: 'Tool executed successfully.',
      }),
    });

    setMockToolRegistry(mockTool);

    const events = await postRootStreamMessage(
      'run a tool in yolo mode',
      'a2a-yolo-mode-test-message',
    );
    assertTaskCreationAndWorkingStatus(events);
    expect(sendMessageStreamSpy).toHaveBeenCalledTimes(2);
    expect(mockTool.execute).toHaveBeenCalledOnce();

    const validatingIndex = findToolCallEventIndex(events, {
      kind: 'tool-call-update',
      status: 'validating',
      callId: 'test-call-id-yolo',
    });
    const scheduledIndex = findToolCallEventIndex(events, {
      kind: 'tool-call-update',
      status: 'scheduled',
      callId: 'test-call-id-yolo',
    });
    const executingIndex = findToolCallEventIndex(events, {
      kind: 'tool-call-update',
      status: 'executing',
      callId: 'test-call-id-yolo',
    });
    const successIndex = findToolCallEventIndex(events, {
      kind: 'tool-call-update',
      status: 'success',
      callId: 'test-call-id-yolo',
    });
    const textContentIndex = findCoderAgentEventIndex(events, {
      kind: 'text-content',
      text: 'Tool executed successfully.',
    });

    assertSingleToolLifecycleOrder({
      validatingIndex,
      scheduledIndex,
      executingIndex,
      successIndex,
      textContentIndex,
    });

    const approvalEvent = findToolCallEvent(events, {
      kind: 'tool-call-confirmation',
      callId: 'test-call-id-yolo',
    });
    expect(approvalEvent).toBeUndefined();

    assertUniqueFinalEventIsLast(events);
  });

  it('should include traceId in status updates when available', async () => {
    const traceId = 'test-trace-id';
    queueSendMessageStreamResponses([
      { type: 'content', value: 'Hello', traceId },
      { type: 'thought', value: { subject: 'Thinking...' }, traceId },
    ]);

    const events = await postRootStreamMessage('hello', 'a2a-trace-id-test');
    assertTaskCreationAndWorkingStatus(events);
    expect(sendMessageStreamSpy).toHaveBeenCalledOnce();

    const textContentEvent = findCoderAgentEvent(events, {
      kind: 'text-content',
      text: 'Hello',
    });
    expect(textContentEvent).toBeDefined();
    expect(getTraceId(textContentEvent as TaskStatusUpdateEvent)).toBe(traceId);

    const thoughtEvent = findCoderAgentEvent(events, {
      kind: 'thought',
      traceId,
    });
    expect(thoughtEvent).toBeDefined();
    expect(thoughtEvent?.status.message?.parts).toMatchObject([
      { kind: 'data', data: { subject: 'Thinking...' } },
    ]);

    assertUniqueFinalEventIsLast(events);
  });

  describe('/listCommands', () => {
    it('should return a list of top-level commands', async () => {
      const mockCommands = [
        {
          name: 'test-command',
          description: 'A test command',
          topLevel: true,
          arguments: [{ name: 'arg1', description: 'Argument 1' }],
          subCommands: [
            {
              name: 'sub-command',
              description: 'A sub command',
              topLevel: false,
              execute: vi.fn(),
            },
          ],
          execute: vi.fn(),
        },
        {
          name: 'another-command',
          description: 'Another test command',
          topLevel: true,
          execute: vi.fn(),
        },
        {
          name: 'not-top-level',
          description: 'Not a top level command',
          topLevel: false,
          execute: vi.fn(),
        },
      ];

      const getAllCommandsSpy = vi
        .spyOn(commandRegistry, 'getAllCommands')
        .mockReturnValue(mockCommands);

      const agent = request.agent(app);
      const res = await agent.get('/listCommands').expect(200);

      expect(res.body).toEqual({
        commands: [
          {
            name: 'test-command',
            description: 'A test command',
            arguments: [{ name: 'arg1', description: 'Argument 1' }],
            subCommands: [
              {
                name: 'sub-command',
                description: 'A sub command',
                arguments: [],
                subCommands: [],
              },
            ],
          },
          {
            name: 'another-command',
            description: 'Another test command',
            arguments: [],
            subCommands: [],
          },
        ],
      });

      expect(getAllCommandsSpy).toHaveBeenCalledOnce();
      getAllCommandsSpy.mockRestore();
    });

    it('should handle cyclic commands gracefully', async () => {
      const warnSpy = vi.spyOn(console, 'warn').mockImplementation(() => {});

      const cyclicCommand: Command = {
        name: 'cyclic-command',
        description: 'A cyclic command',
        topLevel: true,
        execute: vi.fn(),
        subCommands: [],
      };
      cyclicCommand.subCommands?.push(cyclicCommand); // Create cycle

      const getAllCommandsSpy = vi
        .spyOn(commandRegistry, 'getAllCommands')
        .mockReturnValue([cyclicCommand]);

      const agent = request.agent(app);
      const res = await agent.get('/listCommands').expect(200);

      expect(res.body.commands[0].name).toBe('cyclic-command');
      expect(res.body.commands[0].subCommands).toEqual([]);

      expect(warnSpy).toHaveBeenCalledWith(
        'Command cyclic-command already inserted in the response, skipping',
      );

      getAllCommandsSpy.mockRestore();
      warnSpy.mockRestore();
    });
  });

  describe('/executeCommand', () => {
    const mockExtensions = [{ name: 'test-extension', version: '0.0.1' }];

    beforeEach(() => {
      getExtensionsSpy.mockReturnValue(mockExtensions);
    });

    afterEach(() => {
      getExtensionsSpy.mockClear();
    });

    it('should return extensions for valid command', async () => {
      const mockExtensionsCommand = {
        name: 'extensions list',
        description: 'a mock command',
        execute: vi.fn(async (context: CommandContext) => {
          // Simulate the actual command's behavior
          const extensions = context.config.getExtensions();
          return { name: 'extensions list', data: extensions };
        }),
      };
      setMockCommand(mockExtensionsCommand);

      const res = await postExecuteCommand({
        command: 'extensions list',
        args: [],
      }).expect(200);

      expect(res.body).toEqual({
        name: 'extensions list',
        data: mockExtensions,
      });
      expect(getExtensionsSpy).toHaveBeenCalled();
    });

    it('should return 404 for invalid command', async () => {
      setMockCommand(undefined);

      const res = await postExecuteCommand({
        command: 'invalid command',
      }).expect(404);

      expect(res.body.error).toBe('Command not found: invalid command');
      expect(getExtensionsSpy).not.toHaveBeenCalled();
    });

    it('should return 400 for missing command', async () => {
      await postExecuteCommand({
        args: [],
      }).expect(400);
      expect(getExtensionsSpy).not.toHaveBeenCalled();
    });

    it('should return 400 if args is not an array', async () => {
      const res = await postExecuteCommand({
        command: 'extensions.list',
        args: 'not-an-array',
      }).expect(400);

      expect(res.body.error).toBe('"args" field must be an array.');
      expect(getExtensionsSpy).not.toHaveBeenCalled();
    });

    it('should execute a command that does not require a workspace when CODER_AGENT_WORKSPACE_PATH is not set', async () => {
      const mockCommand = {
        name: 'test-command',
        description: 'a mock command',
        execute: vi
          .fn()
          .mockResolvedValue({ name: 'test-command', data: 'success' }),
      };
      setMockCommand(mockCommand);

      delete process.env['CODER_AGENT_WORKSPACE_PATH'];
      const response = await postExecuteCommand({
        command: 'test-command',
        args: [],
      });

      expect(response.status).toBe(200);
      expect(response.body.data).toBe('success');
    });

    it('should return 400 for a command that requires a workspace when CODER_AGENT_WORKSPACE_PATH is not set', async () => {
      const mockWorkspaceCommand = {
        name: 'workspace-command',
        description: 'A command that requires a workspace',
        requiresWorkspace: true,
        execute: vi
          .fn()
          .mockResolvedValue({ name: 'workspace-command', data: 'success' }),
      };
      setMockCommand(mockWorkspaceCommand);

      delete process.env['CODER_AGENT_WORKSPACE_PATH'];
      const response = await postExecuteCommand({
        command: 'workspace-command',
        args: [],
      });

      expect(response.status).toBe(400);
      expect(response.body.error).toBe(
        'Command "workspace-command" requires a workspace, but CODER_AGENT_WORKSPACE_PATH is not set.',
      );
    });

    it('should execute a command that requires a workspace when CODER_AGENT_WORKSPACE_PATH is set', async () => {
      const mockWorkspaceCommand = {
        name: 'workspace-command',
        description: 'A command that requires a workspace',
        requiresWorkspace: true,
        execute: vi
          .fn()
          .mockResolvedValue({ name: 'workspace-command', data: 'success' }),
      };
      setMockCommand(mockWorkspaceCommand);

      process.env['CODER_AGENT_WORKSPACE_PATH'] = '/tmp/test-workspace';
      const response = await postExecuteCommand({
        command: 'workspace-command',
        args: [],
      });

      expect(response.status).toBe(200);
      expect(response.body.data).toBe('success');
    });

    it('should include agentExecutor in context', async () => {
      const mockCommand = {
        name: 'context-check-command',
        description: 'checks context',
        execute: vi.fn(async (context: CommandContext) => {
          if (!context.agentExecutor) {
            throw new Error('agentExecutor missing');
          }
          return { name: 'context-check-command', data: 'success' };
        }),
      };
      setMockCommand(mockCommand);

      const res = await postExecuteCommand({
        command: 'context-check-command',
        args: [],
      }).expect(200);

      expect(res.body.data).toBe('success');
    });

    describe('/executeCommand streaming', () => {
      it('should execute a streaming command and stream back events', (done: (
        err?: unknown,
      ) => void) => {
        const executeSpy = vi.fn(async (context: CommandContext) => {
          context.eventBus?.publish({
            kind: 'status-update',
            status: { state: 'working' },
            taskId: 'test-task',
            contextId: 'test-context',
            final: false,
          });
          context.eventBus?.publish({
            kind: 'status-update',
            status: { state: 'completed' },
            taskId: 'test-task',
            contextId: 'test-context',
            final: true,
          });
          return { name: 'stream-test', data: 'done' };
        });

        const mockStreamCommand = {
          name: 'stream-test',
          description: 'A test streaming command',
          streaming: true,
          execute: executeSpy,
        };
        setMockCommand(mockStreamCommand);

        postExecuteCommand({ command: 'stream-test', args: [] })
          .set('Accept', 'text/event-stream')
          .on('response', (res) => {
            let data = '';
            res.on('data', (chunk: Buffer) => {
              data += chunk.toString();
            });
            res.on('end', () => {
              try {
                const events = streamToSSEEvents(data);
                const statusUpdates = getStatusUpdates(events);

                expect(events.length).toBe(2);
                expect(statusUpdates).toHaveLength(2);
                expect(
                  statusUpdates.map((event) => event.status.state),
                ).toEqual(['working', 'completed']);
                expect(
                  statusUpdates.every(
                    (event) =>
                      event.taskId === 'test-task' &&
                      event.contextId === 'test-context',
                  ),
                ).toBe(true);

                const workingEvent = statusUpdates.find(
                  (event) => event.status.state === 'working',
                );
                expect(workingEvent).toMatchObject({
                  kind: 'status-update',
                  status: { state: 'working' },
                  taskId: 'test-task',
                  contextId: 'test-context',
                  final: false,
                });

                const completedEvent = statusUpdates.find(
                  (event) => event.status.state === 'completed',
                );
                expect(completedEvent).toMatchObject({
                  kind: 'status-update',
                  status: { state: 'completed' },
                  taskId: 'test-task',
                  contextId: 'test-context',
                  final: true,
                });
                expect(executeSpy).toHaveBeenCalled();
                done();
              } catch (e) {
                done(e);
              }
            });
          })
          .end();
      });

      it('should handle non-streaming commands gracefully', async () => {
        const mockNonStreamCommand = {
          name: 'non-stream-test',
          description: 'A test non-streaming command',
          execute: vi
            .fn()
            .mockResolvedValue({ name: 'non-stream-test', data: 'done' }),
        };
        setMockCommand(mockNonStreamCommand);

        const res = await postExecuteCommand({
          command: 'non-stream-test',
          args: [],
        }).expect(200);

        expect(res.body).toEqual({ name: 'non-stream-test', data: 'done' });
      });
    });
  });

  describe('main', () => {
    it('should listen on localhost only', async () => {
      const listenSpy = vi
        .spyOn(express.application, 'listen')
        .mockImplementation((...args: unknown[]) => {
          // Trigger the callback passed to listen
          const callback = args.find(
            (arg): arg is () => void => typeof arg === 'function',
          );
          if (callback) {
            callback();
          }

          return {
            address: () => ({ port: 1234 }),
            on: vi.fn(),
            once: vi.fn(),
            emit: vi.fn(),
          } as unknown as Server;
        });

      // Avoid process.exit if possible, or mock it if main might fail
      const exitSpy = vi
        .spyOn(process, 'exit')
        .mockImplementation(() => undefined as never);

      await main();

      expect(listenSpy).toHaveBeenCalledWith(
        expect.any(Number),
        'localhost',
        expect.any(Function),
      );

      listenSpy.mockRestore();
      exitSpy.mockRestore();
    });
  });
});
