/**
 * @license
 * Copyright 2026 Google LLC
 * SPDX-License-Identifier: Apache-2.0
 */

import { vi, describe, it, expect, beforeEach, afterEach } from 'vitest';
import * as path from 'node:path';
import * as os from 'node:os';
import { GEMINI_DIR } from '../utils/paths.js';
import type { Storage } from '../config/storage.js';
import type { ToolConfirmationOutcome } from '../protocol/tool-confirmation-outcome.js';
import type { ToolEditConfirmationDetails } from '../protocol/tool-confirmation-details-core.js';
import type { ExecuteMemorySaveResult } from './memory-execution.js';
import {
  DEFAULT_CONTEXT_FILENAME,
  getCurrentGeminiMdFilename,
  setGeminiMdFilename,
} from './memory-file-config.js';
import { DefaultMemoryToolRuntimeBridge } from './memory-tool-runtime.js';
import { getMemoryConfirmationDetails } from './memory-confirmation.js';
import { executeMemorySave } from './memory-execution.js';

vi.mock('node:os');
vi.mock('./memory-confirmation.js', () => ({
  getMemoryConfirmationDetails: vi.fn(),
}));
vi.mock('./memory-execution.js', () => ({
  executeMemorySave: vi.fn(),
}));

describe('DefaultMemoryToolRuntimeBridge', () => {
  const mockProjectMemoryDir = path.join(
    '/mock',
    '.gemini',
    'memory',
    'project',
  );
  const mockStorage = {
    getProjectMemoryDir: () => mockProjectMemoryDir,
  } as unknown as Storage;

  beforeEach(() => {
    vi.mocked(os.homedir).mockReturnValue(path.join('/mock', 'home'));
    setGeminiMdFilename(DEFAULT_CONTEXT_FILENAME);
    vi.clearAllMocks();
  });

  afterEach(() => {
    setGeminiMdFilename(DEFAULT_CONTEXT_FILENAME);
  });

  it('resolves the global memory file path with no storage', async () => {
    const bridge = new DefaultMemoryToolRuntimeBridge();
    const params = { fact: 'test fact' };

    expect(bridge.resolveMemoryFilePath(params)).toBe(
      path.join(os.homedir(), GEMINI_DIR, getCurrentGeminiMdFilename()),
    );
  });

  it('resolves the project memory file path when project scope is provided', async () => {
    const bridge = new DefaultMemoryToolRuntimeBridge(mockStorage);
    const params = { fact: 'project fact', scope: 'project' as const };

    expect(bridge.resolveMemoryFilePath(params)).toBe(
      path.join(mockProjectMemoryDir, getCurrentGeminiMdFilename()),
    );
  });

  it('builds a user-facing description from the resolved memory path', () => {
    const bridge = new DefaultMemoryToolRuntimeBridge();
    const params = { fact: 'description fact' };

    expect(bridge.getDescription(params)).toBe(
      `in ${path.join('~', GEMINI_DIR, getCurrentGeminiMdFilename())}`,
    );
  });

  it('delegates confirmation details to the confirmation helper', async () => {
    const bridge = new DefaultMemoryToolRuntimeBridge(mockStorage);
    const params = {
      fact: 'confirmation fact',
      scope: 'project' as const,
      modified_by_user: true,
      modified_content: 'modified content',
    };
    const expectedConfirmation = {
      type: 'edit',
      title: 'Confirm Memory Save',
      fileName: '/tmp',
      filePath: '/tmp',
      fileDiff: '',
      originalContent: '',
      newContent: 'modified content',
      onConfirm: vi.fn(),
    } as ToolEditConfirmationDetails;
    const onConfirm = vi.fn(async (_: ToolConfirmationOutcome) => {});
    vi.mocked(getMemoryConfirmationDetails).mockResolvedValueOnce(
      expectedConfirmation,
    );

    const result = await bridge.getConfirmationDetails({ params, onConfirm });

    expect(result).toBe(expectedConfirmation);
    expect(getMemoryConfirmationDetails).toHaveBeenCalledWith({
      memoryFilePath: path.join(
        mockProjectMemoryDir,
        getCurrentGeminiMdFilename(),
      ),
      params,
      onConfirm,
    });
  });

  it('delegates execution to executeMemorySave', async () => {
    const bridge = new DefaultMemoryToolRuntimeBridge();
    const params = { fact: 'execution fact' };
    const memoryFilePath = path.join(
      os.homedir(),
      GEMINI_DIR,
      getCurrentGeminiMdFilename(),
    );
    const expectedResult: ExecuteMemorySaveResult = {
      result: {
        llmContent: '{"success": true, "message":"ok"}',
        returnDisplay: 'ok',
      },
    };
    vi.mocked(executeMemorySave).mockResolvedValueOnce(expectedResult);

    const result = await bridge.execute({
      params,
      memoryFilePath,
      proposedNewContent: 'proposed',
    });

    expect(result).toBe(expectedResult);
    expect(executeMemorySave).toHaveBeenCalledWith({
      params,
      memoryFilePath,
      proposedNewContent: 'proposed',
    });
  });
});
