/**
 * @license
 * Copyright 2025 Google LLC
 * SPDX-License-Identifier: Apache-2.0
 */

import { vi, describe, it, expect, beforeEach } from 'vitest';
import * as fs from 'node:fs/promises';
import * as path from 'node:path';
import { ToolConfirmationOutcome } from '../protocol/tool-confirmation-outcome.js';
import { getMemoryConfirmationDetails } from './memory-confirmation.js';

vi.mock('node:fs/promises', async (importOriginal) => {
  const actual = await importOriginal();
  return {
    ...(actual as object),
    readFile: vi.fn(),
  };
});

describe('getMemoryConfirmationDetails', () => {
  const memoryFilePath = path.join('/mock', 'home', '.gemini', 'GEMINI.md');

  beforeEach(() => {
    vi.mocked(fs.readFile).mockReset().mockResolvedValue('');
  });

  it('builds confirmation details from generated content when modified content is absent', async () => {
    const params = { fact: 'Test fact' };
    const confirmation = await getMemoryConfirmationDetails({
      memoryFilePath,
      params,
    });

    expect(confirmation.title).toBe(`Confirm Memory Save: ${memoryFilePath}`);
    expect(confirmation.fileName).toBe(memoryFilePath);
    expect(confirmation.filePath).toBe(memoryFilePath);
    expect(confirmation.fileDiff).toContain('Index: GEMINI.md');
    expect(confirmation.fileDiff).toContain('+- Test fact');
    expect(confirmation.originalContent).toBe('');
    expect(confirmation.newContent).toContain('- Test fact');
  });

  it('uses user-modified content when modified_by_user is true', async () => {
    vi.mocked(fs.readFile).mockResolvedValue(
      '## Existing Header\n- existing fact\n',
    );

    const params = {
      fact: 'ignored',
      modified_by_user: true,
      modified_content: '## Injected Header\n- injected fact',
    };
    const confirmation = await getMemoryConfirmationDetails({
      memoryFilePath,
      params,
    });

    expect(confirmation.originalContent).toBe(
      '## Existing Header\n- existing fact\n',
    );
    expect(confirmation.newContent).toBe('## Injected Header\n- injected fact');
    expect(confirmation.fileDiff).toContain('- injected fact');
  });

  it('invokes onConfirm callback with the selected outcome', async () => {
    const onConfirm = vi.fn();
    const params = { fact: 'Test fact' };
    const confirmation = await getMemoryConfirmationDetails({
      memoryFilePath,
      params,
      onConfirm,
    });

    await confirmation.onConfirm(ToolConfirmationOutcome.Cancel);

    expect(onConfirm).toHaveBeenCalledTimes(1);
    expect(onConfirm).toHaveBeenCalledWith(ToolConfirmationOutcome.Cancel);
  });
});
