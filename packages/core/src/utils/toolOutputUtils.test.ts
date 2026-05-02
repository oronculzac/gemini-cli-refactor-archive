/**
 * @license
 * Copyright 2026 Google LLC
 * SPDX-License-Identifier: Apache-2.0
 */

import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';

import * as actualNodeFs from 'node:fs';
import fsPromises from 'node:fs/promises';
import path from 'node:path';
import os from 'node:os';

import {
  saveTruncatedToolOutput,
  formatTruncatedToolOutput,
} from './toolOutputUtils.js';

describe('toolOutputUtils', () => {
  let tempRootDir: string;

  beforeEach(() => {
    tempRootDir = actualNodeFs.mkdtempSync(
      path.join(os.tmpdir(), 'toolOutputUtils-test-'),
    );
  });

  afterEach(() => {
    if (actualNodeFs.existsSync(tempRootDir)) {
      actualNodeFs.rmSync(tempRootDir, { recursive: true, force: true });
    }
    vi.restoreAllMocks();
  });

  describe('saveTruncatedToolOutput & formatTruncatedToolOutput', () => {
    it('should save content to a file with safe name', async () => {
      const content = 'some content';
      const toolName = 'shell';
      const id = 'shell_123';

      const result = await saveTruncatedToolOutput(
        content,
        toolName,
        id,
        tempRootDir,
      );

      const expectedOutputFile = path.join(
        tempRootDir,
        'tool-outputs',
        'shell_123.txt',
      );
      expect(result.outputFile).toBe(expectedOutputFile);

      const savedContent = await fsPromises.readFile(
        expectedOutputFile,
        'utf-8',
      );
      expect(savedContent).toBe(content);
    });

    it('should sanitize tool name in filename', async () => {
      const content = 'content';
      const toolName = '../../dangerous/tool';
      const id = 1;

      const result = await saveTruncatedToolOutput(
        content,
        toolName,
        id,
        tempRootDir,
      );

      // ../../dangerous/tool -> ______dangerous_tool
      const expectedOutputFile = path.join(
        tempRootDir,
        'tool-outputs',
        '______dangerous_tool_1.txt',
      );
      expect(result.outputFile).toBe(expectedOutputFile);
    });

    it('should not duplicate tool name when id already starts with it', async () => {
      const content = 'content';
      const toolName = 'run_shell_command';
      const id = 'run_shell_command_1707400000000_0';

      const result = await saveTruncatedToolOutput(
        content,
        toolName,
        id,
        tempRootDir,
      );

      const expectedOutputFile = path.join(
        tempRootDir,
        'tool-outputs',
        'run_shell_command_1707400000000_0.txt',
      );
      expect(result.outputFile).toBe(expectedOutputFile);
    });

    it('should avoid duplicating a normalized tool prefix in the filename', async () => {
      const content = 'content';
      const toolName = 'Run Shell/Command';
      const id = 'RUN_SHELL_COMMAND_42';

      const result = await saveTruncatedToolOutput(
        content,
        toolName,
        id,
        tempRootDir,
      );

      const expectedOutputFile = path.join(
        tempRootDir,
        'tool-outputs',
        'run_shell_command_42.txt',
      );
      expect(result.outputFile).toBe(expectedOutputFile);
    });

    it('should sanitize id in filename', async () => {
      const content = 'content';
      const toolName = 'shell';
      const id = '../../etc/passwd';

      const result = await saveTruncatedToolOutput(
        content,
        toolName,
        id,
        tempRootDir,
      );

      // ../../etc/passwd -> ______etc_passwd
      const expectedOutputFile = path.join(
        tempRootDir,
        'tool-outputs',
        'shell_______etc_passwd.txt',
      );
      expect(result.outputFile).toBe(expectedOutputFile);
    });

    it('should sanitize sessionId in filename/path', async () => {
      const content = 'content';
      const toolName = 'shell';
      const id = 'shell_1';
      const sessionId = '../../etc/passwd';

      const result = await saveTruncatedToolOutput(
        content,
        toolName,
        id,
        tempRootDir,
        sessionId,
      );

      // ../../etc/passwd -> ______etc_passwd
      const expectedOutputFile = path.join(
        tempRootDir,
        'tool-outputs',
        'session-______etc_passwd',
        'shell_1.txt',
      );
      expect(result.outputFile).toBe(expectedOutputFile);
    });

    it('should truncate showing first 20% and last 80%', () => {
      const content = 'abcdefghijklmnopqrstuvwxyz'; // 26 chars
      const outputFile = '/tmp/out.txt';

      // maxChars=10 -> head=2 (20%), tail=8 (80%)
      const formatted = formatTruncatedToolOutput(content, outputFile, 10);

      expect(formatted).toContain('Showing first 2 and last 8 characters');
      expect(formatted).toContain('For full output see: /tmp/out.txt');
      expect(formatted).toContain('ab'); // first 2 chars
      expect(formatted).toContain('stuvwxyz'); // last 8 chars
      expect(formatted).toContain('[16 characters omitted]'); // 26 - 2 - 8 = 16
    });

    it('should format large content with head/tail truncation', () => {
      const content = 'a'.repeat(50000);
      const outputFile = '/tmp/out.txt';

      // maxChars=4000 -> head=800 (20%), tail=3200 (80%)
      const formatted = formatTruncatedToolOutput(content, outputFile, 4000);

      expect(formatted).toContain(
        'Showing first 800 and last 3,200 characters',
      );
      expect(formatted).toContain('For full output see: /tmp/out.txt');
      expect(formatted).toContain('[46,000 characters omitted]'); // 50000 - 800 - 3200
    });
  });
});
