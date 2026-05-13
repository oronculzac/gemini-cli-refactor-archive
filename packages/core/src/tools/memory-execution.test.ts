/**
 * @license
 * Copyright 2026 Google LLC
 * SPDX-License-Identifier: Apache-2.0
 */

import { vi, describe, it, expect, beforeEach, type Mock } from 'vitest';
import * as fs from 'node:fs/promises';
import * as path from 'node:path';
import { computeNewContent } from './memory-content.js';
import { executeMemorySave } from './memory-execution.js';
import { ToolErrorType } from './tool-error.js';

vi.mock('node:fs/promises', async (importOriginal) => {
  const actual = await importOriginal();
  return {
    ...(actual as object),
    mkdir: vi.fn(),
    readFile: vi.fn(),
    writeFile: vi.fn(),
  };
});

describe('executeMemorySave', () => {
  const memoryFilePath = path.join('/mock', 'home', '.gemini', 'GEMINI.md');

  beforeEach(() => {
    vi.mocked(fs.mkdir).mockReset().mockResolvedValue(undefined);
    vi.mocked(fs.readFile).mockReset().mockResolvedValue('');
    vi.mocked(fs.writeFile).mockReset().mockResolvedValue(undefined);
  });

  it('writes confirmed proposed content without recomputation', async () => {
    const proposedContent = '## Gemini Added Memories\n- confirmed fact\n';
    const params = { fact: 'unused fact' };
    const result = await executeMemorySave({
      params,
      memoryFilePath,
      proposedNewContent: proposedContent,
    });

    expect(fs.mkdir).toHaveBeenCalledWith(path.dirname(memoryFilePath), {
      recursive: true,
    });
    expect(fs.writeFile).toHaveBeenCalledWith(
      memoryFilePath,
      proposedContent,
      'utf-8',
    );
    expect(result.result.llmContent).toBe(
      JSON.stringify({
        success: true,
        message: `Okay, I've remembered that: "unused fact"`,
      }),
    );
    expect(result.resolvedProposedNewContent).toBeUndefined();
  });

  it('recomputes proposed content when fallback is needed', async () => {
    const existingContent =
      '## Existing Header\n- existing fact\n\n## Other\n- another\n';
    const params = { fact: 'new fact' };
    vi.mocked(fs.readFile).mockResolvedValue(existingContent);

    const result = await executeMemorySave({ params, memoryFilePath });
    const expected = computeNewContent(existingContent, params.fact);

    expect(fs.readFile).toHaveBeenCalledWith(memoryFilePath, 'utf-8');
    expect(fs.writeFile).toHaveBeenCalledWith(
      memoryFilePath,
      expected,
      'utf-8',
    );
    expect(result.result.llmContent).toBe(
      JSON.stringify({
        success: true,
        message: `Okay, I've remembered that: "${params.fact}"`,
      }),
    );
    expect(result.resolvedProposedNewContent).toBe(expected);
  });

  it('writes modified user content when provided', async () => {
    const params = {
      fact: 'ignored fact',
      modified_by_user: true,
      modified_content: '## Injector\n- changed content',
    };
    const proposedContent = '## Gemini Added Memories\n- proposed fact\n';

    const result = await executeMemorySave({
      params,
      memoryFilePath,
      proposedNewContent: proposedContent,
    });

    expect(fs.writeFile).toHaveBeenCalledWith(
      memoryFilePath,
      params.modified_content,
      'utf-8',
    );
    expect(result.result.returnDisplay).toBe(
      `Okay, I've updated the memory file with your modifications.`,
    );
    expect(fs.readFile).not.toHaveBeenCalled();
    expect(result.resolvedProposedNewContent).toBeUndefined();
  });

  it('returns an error-shaped ToolResult when writing fails', async () => {
    const params = { fact: 'This will fail' };
    const underlyingError = new Error('Disk full');
    (fs.writeFile as Mock).mockRejectedValue(underlyingError);

    const result = await executeMemorySave({ params, memoryFilePath });

    expect(result.result.llmContent).toBe(
      JSON.stringify({
        success: false,
        error: `Failed to save memory. Detail: ${underlyingError.message}`,
      }),
    );
    expect(result.result.returnDisplay).toBe(
      `Error saving memory: ${underlyingError.message}`,
    );
    expect(result.result.error?.type).toBe(
      ToolErrorType.MEMORY_TOOL_EXECUTION_ERROR,
    );
    expect(result.resolvedProposedNewContent).toBe(
      computeNewContent('', params.fact),
    );
  });
});
