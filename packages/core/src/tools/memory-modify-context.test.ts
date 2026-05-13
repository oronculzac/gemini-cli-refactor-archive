/**
 * @license
 * Copyright 2026 Google LLC
 * SPDX-License-Identifier: Apache-2.0
 */

import { vi, describe, it, expect, beforeEach } from 'vitest';
import type { Storage } from '../config/storage.js';
import { createMemoryModifyContext } from './memory-modify-context.js';
import {
  getProposedMemoryContent,
  resolveMemoryFilePath,
} from './memory-runtime.js';
import { readMemoryFileContent } from './memory-content.js';
import type { SaveMemoryParams } from './memory-runtime.js';

vi.mock('./memory-runtime.js', async (importOriginal) => {
  const actual = await importOriginal();
  return {
    ...(actual as object),
    getProposedMemoryContent: vi.fn(),
    resolveMemoryFilePath: vi.fn(),
  };
});

vi.mock('./memory-content.js', async (importOriginal) => {
  const actual = await importOriginal();
  return {
    ...(actual as object),
    readMemoryFileContent: vi.fn(),
  };
});

describe('createMemoryModifyContext', () => {
  const storage: Storage = {
    getProjectMemoryDir: vi.fn(),
  } as unknown as Storage;

  const params = { fact: 'save this fact', scope: 'project' as const };

  beforeEach(() => {
    vi.mocked(resolveMemoryFilePath).mockReset();
    vi.mocked(resolveMemoryFilePath).mockReturnValue('/mock/.gemini/GEMINI.md');
    vi.mocked(getProposedMemoryContent).mockReset();
    vi.mocked(readMemoryFileContent).mockReset();
  });

  it('resolves file path for memory operations', () => {
    const context = createMemoryModifyContext(storage);

    const filePath = context.getFilePath(params);

    expect(filePath).toBe('/mock/.gemini/GEMINI.md');
    expect(vi.mocked(resolveMemoryFilePath)).toHaveBeenCalledTimes(1);
    expect(vi.mocked(resolveMemoryFilePath)).toHaveBeenCalledWith(
      params,
      storage,
    );
  });

  it('delegates current content reads to the memory content reader', async () => {
    vi.mocked(readMemoryFileContent).mockResolvedValue(
      'current-memory-content',
    );
    const context = createMemoryModifyContext(storage);

    const currentContent = await context.getCurrentContent(params);

    expect(currentContent).toBe('current-memory-content');
    expect(vi.mocked(readMemoryFileContent)).toHaveBeenCalledTimes(1);
    expect(vi.mocked(readMemoryFileContent)).toHaveBeenCalledWith(
      '/mock/.gemini/GEMINI.md',
    );
  });

  it('delegates proposed content generation to memory runtime helper', async () => {
    vi.mocked(getProposedMemoryContent).mockResolvedValue(
      'proposed-memory-content',
    );
    const context = createMemoryModifyContext(storage);

    const proposedContent = await context.getProposedContent(params);

    expect(proposedContent).toBe('proposed-memory-content');
    expect(vi.mocked(getProposedMemoryContent)).toHaveBeenCalledTimes(1);
    expect(vi.mocked(getProposedMemoryContent)).toHaveBeenCalledWith(
      params,
      storage,
    );
  });

  it('marks updates as user-edited and preserves base params', () => {
    const context = createMemoryModifyContext(storage);
    const originalParams: SaveMemoryParams = { fact: 'base fact' };

    const updatedParams = context.createUpdatedParams(
      '',
      'modified proposal',
      originalParams,
    );

    expect(updatedParams).toEqual({
      fact: 'base fact',
      modified_by_user: true,
      modified_content: 'modified proposal',
    });
  });
});
