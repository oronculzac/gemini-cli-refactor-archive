/**
 * @license
 * Copyright 2025 Google LLC
 * SPDX-License-Identifier: Apache-2.0
 */

import * as path from 'node:path';
import type {
  Task as SDKTask,
  TaskStatusUpdateEvent,
  SendStreamingMessageSuccessResponse,
} from '@a2a-js/sdk';
import {
  DEFAULT_GEMINI_MODEL,
  DEFAULT_TRUNCATE_TOOL_OUTPUT_THRESHOLD,
  type MessageBus,
  PolicyDecision,
  tmpdir,
  type Config,
  type Storage,
  NoopSandboxManager,
  type ToolRegistry,
  type SandboxManager,
  type GeminiClient,
} from '@google/gemini-cli-core';
import { ApprovalMode } from '@google/gemini-cli-protocol';
import { createMockMessageBus } from '@google/gemini-cli-core/src/test-utils/mock-message-bus.js';
import { expect, vi } from 'vitest';

export type StatusUpdateSnapshot = {
  kind: string | undefined;
  status: string | undefined;
  callId: string | undefined;
};

export type ToolCallEventQuery = {
  kind?: 'tool-call-update' | 'tool-call-confirmation';
  status?: string | string[];
  callId?: string;
};

export type CoderAgentEventQuery = {
  kind?: string;
  state?: string;
  text?: string;
  traceId?: string;
};

export function createMockConfig(
  overrides: Partial<Config> = {},
): Partial<Config> {
  const tmpDir = tmpdir();
  const mockGeminiClient = {
    initialize: vi.fn().mockResolvedValue(undefined),
    addHistory: vi.fn(),
    sendMessageStream: vi.fn(async function* () {
      yield* [];
    }),
    getUserTier: vi.fn(),
    dispose: vi.fn(),
    updateSystemInstruction: vi.fn(),
    resetChat: vi.fn(),
    clearCurrentSequenceModel: vi.fn(),
  };
  // eslint-disable-next-line @typescript-eslint/no-unsafe-type-assertion
  const mockConfig = {
    get config() {
      // eslint-disable-next-line @typescript-eslint/no-unsafe-type-assertion
      return this as unknown as Config;
    },
    get toolRegistry() {
      // eslint-disable-next-line @typescript-eslint/no-unsafe-type-assertion
      const config = this as unknown as Config;
      // eslint-disable-next-line @typescript-eslint/no-unsafe-type-assertion
      return config.getToolRegistry?.() as unknown as ToolRegistry;
    },
    get messageBus() {
      return (
        // eslint-disable-next-line @typescript-eslint/no-unsafe-type-assertion
        (this as unknown as Config).getMessageBus?.() as unknown as MessageBus
      );
    },
    get geminiClient() {
      // eslint-disable-next-line @typescript-eslint/no-unsafe-type-assertion
      const config = this as unknown as Config;
      // eslint-disable-next-line @typescript-eslint/no-unsafe-type-assertion
      return config.getGeminiClient?.() as unknown as GeminiClient;
    },
    getToolRegistry: vi.fn().mockReturnValue({
      getTool: vi.fn(),
      getAllToolNames: vi.fn().mockReturnValue([]),
      getAllTools: vi.fn().mockReturnValue([]),
      getToolsByServer: vi.fn().mockReturnValue([]),
    }),
    getApprovalMode: vi.fn().mockReturnValue(ApprovalMode.DEFAULT),
    getIdeMode: vi.fn().mockReturnValue(false),
    isInteractive: () => true,
    getAllowedTools: vi.fn().mockReturnValue([]),
    getWorkspaceContext: vi.fn().mockReturnValue({
      isPathWithinWorkspace: () => true,
    }),
    getTargetDir: () => tmpDir,
    getCheckpointingEnabled: vi.fn().mockReturnValue(false),
    // eslint-disable-next-line @typescript-eslint/no-unsafe-type-assertion
    storage: {
      getProjectTempDir: () => tmpDir,
      getProjectTempCheckpointsDir: () => path.join(tmpDir, 'checkpoints'),
    } as Storage,
    getTruncateToolOutputThreshold: () =>
      DEFAULT_TRUNCATE_TOOL_OUTPUT_THRESHOLD,
    getActiveModel: vi.fn().mockReturnValue(DEFAULT_GEMINI_MODEL),
    getDebugMode: vi.fn().mockReturnValue(false),
    getContentGeneratorConfig: vi.fn().mockReturnValue({ model: 'gemini-pro' }),
    getModel: vi.fn().mockReturnValue('gemini-pro'),
    getUsageStatisticsEnabled: vi.fn().mockReturnValue(false),
    setFallbackModelHandler: vi.fn(),
    initialize: vi.fn().mockResolvedValue(undefined),
    getProxy: vi.fn().mockReturnValue(undefined),
    getHistory: vi.fn().mockReturnValue([]),
    getEmbeddingModel: vi.fn().mockReturnValue('text-embedding-004'),
    getSessionId: vi.fn().mockReturnValue('test-session-id'),
    getUserTier: vi.fn(),
    getMessageBus: vi.fn(),
    getPolicyEngine: vi.fn(),
    getEnableExtensionReloading: vi.fn().mockReturnValue(false),
    getEnableHooks: vi.fn().mockReturnValue(false),
    getMcpClientManager: vi.fn().mockReturnValue({
      getMcpServers: vi.fn().mockReturnValue({}),
    }),
    getTelemetryLogPromptsEnabled: vi.fn().mockReturnValue(false),
    getGitService: vi.fn(),
    validatePathAccess: vi.fn().mockReturnValue(undefined),
    getShellExecutionConfig: vi.fn().mockReturnValue({
      // eslint-disable-next-line @typescript-eslint/no-unsafe-type-assertion
      sandboxManager: new NoopSandboxManager() as unknown as SandboxManager,
      sanitizationConfig: {
        allowedEnvironmentVariables: [],
        blockedEnvironmentVariables: [],
        enableEnvironmentVariableRedaction: false,
      },
    }),
    isAutoDistillationEnabled: vi.fn().mockReturnValue(false),
    getContextManagementConfig: vi.fn().mockReturnValue({ enabled: false }),
    ...overrides,
  } as unknown as Config;

  // eslint-disable-next-line @typescript-eslint/no-unsafe-type-assertion
  (mockConfig as unknown as { config: Config; promptId: string }).promptId =
    'test-prompt-id';

  mockConfig.getMessageBus = vi.fn().mockReturnValue(createMockMessageBus());
  mockConfig.getHookSystem = vi.fn();
  mockConfig.getGeminiClient = vi.fn().mockReturnValue(mockGeminiClient);

  mockConfig.getPolicyEngine = vi.fn().mockReturnValue({
    check: async () => {
      const mode = mockConfig.getApprovalMode();
      if (mode === ApprovalMode.YOLO) {
        return { decision: PolicyDecision.ALLOW };
      }
      return { decision: PolicyDecision.ASK_USER };
    },
  });

  return mockConfig;
}

export function createStreamMessageRequest(
  text: string,
  messageId: string,
  taskId?: string,
) {
  const request: {
    jsonrpc: string;
    id: string;
    method: string;
    params: {
      message: {
        kind: string;
        role: string;
        parts: [{ kind: string; text: string }];
        messageId: string;
      };
      metadata: {
        coderAgent: {
          kind: string;
          workspacePath: string;
        };
      };
      taskId?: string;
    };
  } = {
    jsonrpc: '2.0',
    id: '1',
    method: 'message/stream',
    params: {
      message: {
        kind: 'message',
        role: 'user',
        parts: [{ kind: 'text', text }],
        messageId,
      },
      metadata: {
        coderAgent: {
          kind: 'agent-settings',
          workspacePath: '/tmp',
        },
      },
    },
  };

  if (taskId) {
    request.params.taskId = taskId;
  }

  return request;
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null;
}

function isSendStreamingMessageSuccessResponse(
  value: unknown,
): value is SendStreamingMessageSuccessResponse {
  if (!isRecord(value)) {
    return false;
  }

  return value.jsonrpc === '2.0' && 'result' in value && 'id' in value;
}

export function streamToSSEEvents(
  stream: string,
): SendStreamingMessageSuccessResponse[] {
  return stream
    .split('\n\n')
    .filter(Boolean)
    .map((chunk): SendStreamingMessageSuccessResponse => {
      const dataLine = chunk
        .split('\n')
        .find((line) => line.startsWith('data: '));
      if (!dataLine) {
        throw new Error(`Invalid SSE chunk found: "${chunk}"`);
      }
      const parsed: unknown = JSON.parse(dataLine.substring(6));
      if (!isSendStreamingMessageSuccessResponse(parsed)) {
        throw new Error(`Invalid SSE payload found: "${dataLine}"`);
      }
      return parsed;
    });
}

export function getStatusUpdates(
  events: SendStreamingMessageSuccessResponse[],
): TaskStatusUpdateEvent[] {
  return events
    .map((event) => event.result)
    .filter(
      (result): result is TaskStatusUpdateEvent =>
        result.kind === 'status-update',
    );
}

export function findStatusUpdate(
  events: SendStreamingMessageSuccessResponse[],
  predicate: (event: TaskStatusUpdateEvent) => boolean,
): TaskStatusUpdateEvent | undefined {
  return getStatusUpdates(events).find(predicate);
}

export function findStatusUpdateIndex(
  events: SendStreamingMessageSuccessResponse[],
  predicate: (event: TaskStatusUpdateEvent) => boolean,
): number {
  return getStatusUpdates(events).findIndex(predicate);
}

export function getToolStatusPayload(
  event: TaskStatusUpdateEvent,
): Record<string, unknown> | undefined {
  const part = event.status.message?.parts[0];
  return part?.kind === 'data' &&
    part.data &&
    typeof part.data === 'object' &&
    !Array.isArray(part.data)
    ? (part.data as Record<string, unknown>)
    : undefined;
}

export function getCoderAgentKind(
  event: TaskStatusUpdateEvent,
): string | undefined {
  const coderAgent = event.metadata?.['coderAgent'];
  return coderAgent &&
    typeof coderAgent === 'object' &&
    'kind' in coderAgent &&
    typeof coderAgent.kind === 'string'
    ? coderAgent.kind
    : undefined;
}

export function getToolCallId(
  event: TaskStatusUpdateEvent,
): string | undefined {
  const request = getToolStatusPayload(event)?.['request'];
  return request &&
    typeof request === 'object' &&
    'callId' in request &&
    typeof request.callId === 'string'
    ? request.callId
    : undefined;
}

export function getToolStatus(
  event: TaskStatusUpdateEvent,
): string | undefined {
  const status = getToolStatusPayload(event)?.['status'];
  return typeof status === 'string' ? status : undefined;
}

export function getTextContent(
  event: TaskStatusUpdateEvent,
): string | undefined {
  const part = event.status.message?.parts[0];
  return part?.kind === 'text' ? part.text : undefined;
}

export function getTraceId(event: TaskStatusUpdateEvent): string | undefined {
  const traceId = event.metadata?.['traceId'];
  return typeof traceId === 'string' ? traceId : undefined;
}

export function toStatusUpdateSnapshot(
  event: TaskStatusUpdateEvent,
): StatusUpdateSnapshot {
  return {
    kind: getCoderAgentKind(event),
    status: getToolStatus(event),
    callId: getToolCallId(event),
  };
}

export function matchesToolCallEvent(
  event: TaskStatusUpdateEvent,
  query: ToolCallEventQuery,
): boolean {
  const eventKind = getCoderAgentKind(event);
  const eventStatus = getToolStatus(event);
  const eventCallId = getToolCallId(event);

  if (query.kind !== undefined && eventKind !== query.kind) {
    return false;
  }

  if (query.callId !== undefined && eventCallId !== query.callId) {
    return false;
  }

  if (query.status !== undefined) {
    const allowedStatuses = Array.isArray(query.status)
      ? query.status
      : [query.status];
    if (!allowedStatuses.includes(eventStatus ?? '')) {
      return false;
    }
  }

  return true;
}

export function findToolCallEvent(
  events: SendStreamingMessageSuccessResponse[],
  query: ToolCallEventQuery,
): TaskStatusUpdateEvent | undefined {
  return findStatusUpdate(events, (event) =>
    matchesToolCallEvent(event, query),
  );
}

export function findToolCallEventIndex(
  events: SendStreamingMessageSuccessResponse[],
  query: ToolCallEventQuery,
): number {
  return findStatusUpdateIndex(events, (event) =>
    matchesToolCallEvent(event, query),
  );
}

export function matchesCoderAgentEvent(
  event: TaskStatusUpdateEvent,
  query: CoderAgentEventQuery,
): boolean {
  if (query.kind !== undefined && getCoderAgentKind(event) !== query.kind) {
    return false;
  }

  if (query.state !== undefined && event.status.state !== query.state) {
    return false;
  }

  if (query.text !== undefined && getTextContent(event) !== query.text) {
    return false;
  }

  if (query.traceId !== undefined && getTraceId(event) !== query.traceId) {
    return false;
  }

  return true;
}

export function findCoderAgentEvent(
  events: SendStreamingMessageSuccessResponse[],
  query: CoderAgentEventQuery,
): TaskStatusUpdateEvent | undefined {
  return findStatusUpdate(events, (event) =>
    matchesCoderAgentEvent(event, query),
  );
}

export function findCoderAgentEventIndex(
  events: SendStreamingMessageSuccessResponse[],
  query: CoderAgentEventQuery,
): number {
  return findStatusUpdateIndex(events, (event) =>
    matchesCoderAgentEvent(event, query),
  );
}

export function assertSingleToolLifecycleOrder({
  validatingIndex,
  scheduledIndex,
  executingIndex,
  successIndex,
  textContentIndex,
}: {
  validatingIndex: number;
  scheduledIndex: number;
  executingIndex: number;
  successIndex: number;
  textContentIndex?: number;
}) {
  expect(validatingIndex).toBeGreaterThanOrEqual(0);
  expect(scheduledIndex).toBeGreaterThan(validatingIndex);
  expect(executingIndex).toBeGreaterThan(scheduledIndex);
  expect(successIndex).toBeGreaterThan(executingIndex);

  if (textContentIndex !== undefined) {
    expect(textContentIndex).toBeGreaterThan(successIndex);
  }
}

export function assertUniqueFinalEventIsLast(
  events: SendStreamingMessageSuccessResponse[],
) {
  // Final event is input-required & final
  // eslint-disable-next-line @typescript-eslint/no-unsafe-type-assertion
  const finalEvent = events[events.length - 1].result as TaskStatusUpdateEvent;
  expect(finalEvent.metadata?.['coderAgent']).toMatchObject({
    kind: 'state-change',
  });
  expect(finalEvent.status?.state).toBe('input-required');
  expect(finalEvent.final).toBe(true);

  // There is only one event with final and its the last
  expect(
    // eslint-disable-next-line @typescript-eslint/no-unsafe-type-assertion
    events.filter((e) => (e.result as TaskStatusUpdateEvent).final).length,
  ).toBe(1);
  expect(
    // eslint-disable-next-line @typescript-eslint/no-unsafe-type-assertion
    events.findIndex((e) => (e.result as TaskStatusUpdateEvent).final),
  ).toBe(events.length - 1);
}

export function assertTaskCreationAndWorkingStatus(
  events: SendStreamingMessageSuccessResponse[],
) {
  const startOfStream = events
    .map((event) => event.result)
    .filter(
      (result): result is SDKTask | TaskStatusUpdateEvent =>
        result.kind === 'task' || result.kind === 'status-update',
    )
    .slice(0, 2);

  expect(startOfStream).toHaveLength(2);
  expect(startOfStream[0]).toMatchObject({
    kind: 'task',
    status: { state: 'submitted' },
  });
  expect(startOfStream[1]).toMatchObject({
    kind: 'status-update',
    status: { state: 'working' },
  });
}
