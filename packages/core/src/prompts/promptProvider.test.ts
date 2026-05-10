/**
 * @license
 * Copyright 2026 Google LLC
 * SPDX-License-Identifier: Apache-2.0
 */

import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';
import {
  PromptProvider,
  type PromptProviderContext,
} from './promptProvider.js';
import {
  getAllGeminiMdFilenames,
  DEFAULT_CONTEXT_FILENAME,
} from '../tools/memory-file-config.js';
import {
  PREVIEW_GEMINI_MODEL,
  DEFAULT_GEMINI_MODEL,
} from '../config/models.js';
import { ApprovalMode } from '../protocol/approval-mode.js';
import { DiscoveredMCPTool } from '../tools/mcp-tool.js';
import { MockTool } from '../test-utils/mock-tool.js';
import { UPDATE_TOPIC_TOOL_NAME } from '../tools/tool-names.js';
import { TopicState } from '../config/topicState.js';
import type { CallableTool } from '@google/genai';
import type { MessageBus } from '../confirmation-bus/message-bus.js';

vi.mock('../tools/memory-file-config.js', async (importOriginal) => {
  const actual = await importOriginal();
  return {
    ...(actual as object),
    getAllGeminiMdFilenames: vi.fn(),
  };
});

vi.mock('../utils/gitUtils', () => ({
  isGitRepository: vi.fn().mockReturnValue(false),
}));

describe('PromptProvider', () => {
  let mockContext: PromptProviderContext;
  let topicState: TopicState;

  beforeEach(() => {
    vi.resetAllMocks();
    vi.stubEnv('GEMINI_SYSTEM_MD', '');
    vi.stubEnv('GEMINI_WRITE_SYSTEM_MD', '');
    topicState = new TopicState();

    const mockToolRegistry = {
      getAllToolNames: vi.fn().mockReturnValue([]),
      getAllTools: vi.fn().mockReturnValue([]),
    };
    mockContext = {
      config: {
        getApprovalMode: vi.fn(),
        getActiveModel: vi.fn().mockReturnValue(PREVIEW_GEMINI_MODEL),
        getHasAccessToPreviewModel: vi.fn().mockReturnValue(true),
        getAgentRegistry: vi.fn().mockReturnValue({
          getAllDefinitions: vi.fn().mockReturnValue([]),
        }),
        getApprovedPlanPath: vi.fn().mockReturnValue(undefined),
        getEnableShellOutputEfficiency: vi.fn().mockReturnValue(true),
        getGemini31LaunchedSync: vi.fn().mockReturnValue(true),
        getGemini31FlashLiteLaunchedSync: vi.fn(),
        getSandboxEnabled: vi.fn().mockReturnValue(false),
        getSkillManager: vi.fn().mockReturnValue({
          getSkills: vi.fn().mockReturnValue([]),
        }),
        isInteractive: vi.fn().mockReturnValue(true),
        isInteractiveShellEnabled: vi.fn().mockReturnValue(true),
        isMemoryManagerEnabled: vi.fn().mockReturnValue(false),
        isTrackerEnabled: vi.fn().mockReturnValue(false),
        isTopicUpdateNarrationEnabled: vi.fn().mockReturnValue(false),
        storage: {
          getProjectTempDir: vi.fn().mockReturnValue('/tmp/project-temp'),
          getPlansDir: vi.fn().mockReturnValue('/tmp/project-temp/plans'),
        },
        topicState,
      },
      toolRegistry: mockToolRegistry,
    } as PromptProviderContext;
  });

  afterEach(() => {
    vi.unstubAllEnvs();
  });

  it('should handle multiple context filenames in the system prompt', () => {
    vi.mocked(getAllGeminiMdFilenames).mockReturnValue([
      DEFAULT_CONTEXT_FILENAME,
      'CUSTOM.md',
      'ANOTHER.md',
    ]);

    const provider = new PromptProvider();
    const prompt = provider.getCoreSystemPrompt(mockContext);

    // Verify renderCoreMandates usage
    expect(prompt).toContain(
      `Instructions found in \`${DEFAULT_CONTEXT_FILENAME}\`, \`CUSTOM.md\` or \`ANOTHER.md\` files are foundational mandates.`,
    );
  });

  it('should handle multiple context filenames in user memory section', () => {
    vi.mocked(getAllGeminiMdFilenames).mockReturnValue([
      DEFAULT_CONTEXT_FILENAME,
      'CUSTOM.md',
    ]);

    const provider = new PromptProvider();
    const prompt = provider.getCoreSystemPrompt(
      mockContext,
      'Some memory content',
    );

    // Verify renderUserMemory usage
    expect(prompt).toContain(
      `# Contextual Instructions (${DEFAULT_CONTEXT_FILENAME}, CUSTOM.md)`,
    );
  });

  describe('plan mode prompt', () => {
    const mockMessageBus = {
      publish: vi.fn(),
      subscribe: vi.fn(),
      unsubscribe: vi.fn(),
    } as unknown as MessageBus;

    beforeEach(() => {
      vi.mocked(getAllGeminiMdFilenames).mockReturnValue([
        DEFAULT_CONTEXT_FILENAME,
      ]);
      (
        mockContext.config.getApprovalMode as ReturnType<typeof vi.fn>
      ).mockReturnValue(ApprovalMode.PLAN);
    });

    it('should list all active tools from ToolRegistry in plan mode prompt', () => {
      const mockTools = [
        new MockTool({ name: 'glob', displayName: 'Glob' }),
        new MockTool({ name: 'read_file', displayName: 'ReadFile' }),
        new MockTool({ name: 'write_file', displayName: 'WriteFile' }),
        new MockTool({ name: 'replace', displayName: 'Replace' }),
      ];
      mockContext = {
        ...mockContext,
        toolRegistry: {
          getAllToolNames: vi
            .fn()
            .mockReturnValue(mockTools.map((t) => t.name)),
          getAllTools: vi.fn().mockReturnValue(mockTools),
        },
      };

      const provider = new PromptProvider();
      const prompt = provider.getCoreSystemPrompt(mockContext);

      expect(prompt).toContain('`glob`');
      expect(prompt).toContain('`read_file`');
      expect(prompt).toContain('`write_file`');
      expect(prompt).toContain('`replace`');
    });

    it('should show server name for MCP tools in plan mode prompt', () => {
      const mcpTool = new DiscoveredMCPTool(
        {} as CallableTool,
        'my-mcp-server',
        'mcp_read',
        'An MCP read tool',
        {},
        mockMessageBus,
        undefined,
        true,
      );
      const mockTools = [
        new MockTool({ name: 'glob', displayName: 'Glob' }),
        mcpTool,
      ];
      mockContext = {
        ...mockContext,
        toolRegistry: {
          getAllToolNames: vi
            .fn()
            .mockReturnValue(mockTools.map((t) => t.name)),
          getAllTools: vi.fn().mockReturnValue(mockTools),
        },
      };

      const provider = new PromptProvider();
      const prompt = provider.getCoreSystemPrompt(mockContext);

      expect(prompt).toContain('`mcp_my-mcp-server_mcp_read` (my-mcp-server)');
    });

    it('should include write constraint message in plan mode prompt', () => {
      const mockTools = [
        new MockTool({ name: 'glob', displayName: 'Glob' }),
        new MockTool({ name: 'write_file', displayName: 'WriteFile' }),
        new MockTool({ name: 'replace', displayName: 'Replace' }),
      ];
      mockContext = {
        ...mockContext,
        toolRegistry: {
          getAllToolNames: vi
            .fn()
            .mockReturnValue(mockTools.map((t) => t.name)),
          getAllTools: vi.fn().mockReturnValue(mockTools),
        },
      };

      const provider = new PromptProvider();
      const prompt = provider.getCoreSystemPrompt(mockContext);

      expect(prompt).toContain(
        '`write_file` and `replace` may ONLY be used to write .md plan files',
      );
      expect(prompt).toContain('/tmp/project-temp/plans/');
    });
  });

  describe('getCompressionPrompt', () => {
    it('should include plan preservation instructions when an approved plan path is provided', () => {
      const planPath = '/path/to/plan.md';
      (
        mockContext.config.getApprovedPlanPath as ReturnType<typeof vi.fn>
      ).mockReturnValue(planPath);

      const provider = new PromptProvider();
      const prompt = provider.getCompressionPrompt(mockContext);

      expect(prompt).toContain('### APPROVED PLAN PRESERVATION');
      expect(prompt).toContain(planPath);

      // Verify it's BEFORE the structure example
      const structureMarker = 'The structure MUST be as follows:';
      const planPreservationMarker = '### APPROVED PLAN PRESERVATION';

      const structureIndex = prompt.indexOf(structureMarker);
      const planPreservationIndex = prompt.indexOf(planPreservationMarker);

      expect(planPreservationIndex).toBeGreaterThan(-1);
      expect(structureIndex).toBeGreaterThan(-1);
      expect(planPreservationIndex).toBeLessThan(structureIndex);
    });

    it('should NOT include plan preservation instructions when no approved plan path is provided', () => {
      (
        mockContext.config.getApprovedPlanPath as ReturnType<typeof vi.fn>
      ).mockReturnValue(undefined);

      const provider = new PromptProvider();
      const prompt = provider.getCompressionPrompt(mockContext);

      expect(prompt).not.toContain('### APPROVED PLAN PRESERVATION');
    });
  });

  describe('Topic & Update Narration', () => {
    beforeEach(() => {
      topicState.reset();
      vi.mocked(
        mockContext.config.isTopicUpdateNarrationEnabled,
      ).mockReturnValue(true);
      mockContext = {
        ...mockContext,
        toolRegistry: {
          getAllToolNames: vi.fn().mockReturnValue([UPDATE_TOPIC_TOOL_NAME]),
          getAllTools: vi.fn().mockReturnValue([
            new MockTool({
              name: UPDATE_TOPIC_TOOL_NAME,
              displayName: 'Topic',
            }),
          ]),
        },
      };
      vi.mocked(mockContext.config.getHasAccessToPreviewModel).mockReturnValue(
        true,
      );
      vi.mocked(mockContext.config.getGemini31LaunchedSync).mockReturnValue(
        true,
      );
    });

    it('should include active topic context when narration is enabled', () => {
      topicState.setTopic('Active Chapter');
      const provider = new PromptProvider();
      const prompt = provider.getCoreSystemPrompt(mockContext);

      expect(prompt).toContain('[Active Topic: Active Chapter]');
    });

    it('should NOT include active topic context when narration is disabled', () => {
      vi.mocked(
        mockContext.config.isTopicUpdateNarrationEnabled,
      ).mockReturnValue(false);
      topicState.setTopic('Active Chapter');
      const provider = new PromptProvider();
      const prompt = provider.getCoreSystemPrompt(mockContext);

      expect(prompt).not.toContain('[Active Topic: Active Chapter]');
    });

    it('should filter out update_topic tool when narration is disabled', () => {
      vi.mocked(mockContext.config.getApprovalMode).mockReturnValue(
        ApprovalMode.PLAN,
      );
      vi.mocked(
        mockContext.config.isTopicUpdateNarrationEnabled,
      ).mockReturnValue(false);
      // Simulate registry behavior where it filters out update_topic
      vi.mocked(mockContext.toolRegistry.getAllToolNames).mockReturnValue([]);
      vi.mocked(mockContext.toolRegistry.getAllTools).mockReturnValue([]);

      const provider = new PromptProvider();

      const prompt = provider.getCoreSystemPrompt(mockContext);
      expect(prompt).not.toContain(UPDATE_TOPIC_TOOL_NAME);
    });

    it('should NOT filter out update_topic tool when narration is enabled', () => {
      vi.mocked(mockContext.config.getApprovalMode).mockReturnValue(
        ApprovalMode.PLAN,
      );
      vi.mocked(
        mockContext.config.isTopicUpdateNarrationEnabled,
      ).mockReturnValue(true);
      const provider = new PromptProvider();
      const prompt = provider.getCoreSystemPrompt(mockContext);

      expect(prompt).toContain(`<tool>\`${UPDATE_TOPIC_TOOL_NAME}\`</tool>`);
    });

    it('should include topic update instructions in legacy model prompt when enabled', () => {
      vi.mocked(mockContext.config.getActiveModel).mockReturnValue(
        DEFAULT_GEMINI_MODEL,
      );
      vi.mocked(
        mockContext.config.isTopicUpdateNarrationEnabled,
      ).mockReturnValue(true);

      const provider = new PromptProvider();
      const prompt = provider.getCoreSystemPrompt(mockContext);

      expect(prompt).toContain('## Topic Updates');
      expect(prompt).toContain(UPDATE_TOPIC_TOOL_NAME);
      expect(prompt).toContain('No Chitchat');
      expect(prompt).toContain('Topic Model');
    });
  });
});
