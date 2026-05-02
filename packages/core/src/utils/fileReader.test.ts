/**
 * @license
 * Copyright 2026 Google LLC
 * SPDX-License-Identifier: Apache-2.0
 */

import { describe, it, expect, beforeEach, afterEach } from 'vitest';
import fsPromises from 'node:fs/promises';
import path from 'node:path';
import os from 'node:os';
import { readFileWithEncoding } from './fileReader.js';

describe('fileReader', () => {
  let testDir: string;

  beforeEach(async () => {
    testDir = await fsPromises.mkdtemp(
      path.join(await fsPromises.realpath(os.tmpdir()), 'fileReader-test-'),
    );
  });

  afterEach(async () => {
    if (testDir) {
      await fsPromises.rm(testDir, { recursive: true, force: true });
    }
  });

  describe('readFileWithEncoding', () => {
    it('should read UTF-8 BOM file correctly', async () => {
      const content = 'Hello, 世界! 🌍';
      const utf8Bom = Buffer.from([0xef, 0xbb, 0xbf]);
      const utf8Content = Buffer.from(content, 'utf8');
      const fullBuffer = Buffer.concat([utf8Bom, utf8Content]);

      const filePath = path.join(testDir, 'utf8-bom.txt');
      await fsPromises.writeFile(filePath, fullBuffer);

      const result = await readFileWithEncoding(filePath);
      expect(result).toBe(content);
    });

    it('should read UTF-16 LE BOM file correctly', async () => {
      const content = 'Hello, 世界! 🌍';
      const utf16leBom = Buffer.from([0xff, 0xfe]);
      const utf16leContent = Buffer.from(content, 'utf16le');
      const fullBuffer = Buffer.concat([utf16leBom, utf16leContent]);

      const filePath = path.join(testDir, 'utf16le-bom.txt');
      await fsPromises.writeFile(filePath, fullBuffer);

      const result = await readFileWithEncoding(filePath);
      expect(result).toBe(content);
    });

    it('should read UTF-16 BE BOM file correctly', async () => {
      const content = 'Hello, 世界! 🌍';
      const utf16beBom = Buffer.from([0xfe, 0xff]);
      const chars = Array.from(content);
      const utf16beBytes: number[] = [];

      for (const char of chars) {
        const code = char.codePointAt(0)!;
        if (code > 0xffff) {
          const surrogate1 = 0xd800 + ((code - 0x10000) >> 10);
          const surrogate2 = 0xdc00 + ((code - 0x10000) & 0x3ff);
          utf16beBytes.push((surrogate1 >> 8) & 0xff, surrogate1 & 0xff);
          utf16beBytes.push((surrogate2 >> 8) & 0xff, surrogate2 & 0xff);
        } else {
          utf16beBytes.push((code >> 8) & 0xff, code & 0xff);
        }
      }

      const utf16beContent = Buffer.from(utf16beBytes);
      const fullBuffer = Buffer.concat([utf16beBom, utf16beContent]);

      const filePath = path.join(testDir, 'utf16be-bom.txt');
      await fsPromises.writeFile(filePath, fullBuffer);

      const result = await readFileWithEncoding(filePath);
      expect(result).toBe(content);
    });

    it('should read UTF-32 LE BOM file correctly', async () => {
      const content = 'Hello, 世界! 🌍';
      const utf32leBom = Buffer.from([0xff, 0xfe, 0x00, 0x00]);

      const utf32leBytes: number[] = [];
      for (const char of Array.from(content)) {
        const code = char.codePointAt(0)!;
        utf32leBytes.push(
          code & 0xff,
          (code >> 8) & 0xff,
          (code >> 16) & 0xff,
          (code >> 24) & 0xff,
        );
      }

      const utf32leContent = Buffer.from(utf32leBytes);
      const fullBuffer = Buffer.concat([utf32leBom, utf32leContent]);

      const filePath = path.join(testDir, 'utf32le-bom.txt');
      await fsPromises.writeFile(filePath, fullBuffer);

      const result = await readFileWithEncoding(filePath);
      expect(result).toBe(content);
    });

    it('should read UTF-32 BE BOM file correctly', async () => {
      const content = 'Hello, 世界! 🌍';
      const utf32beBom = Buffer.from([0x00, 0x00, 0xfe, 0xff]);

      const utf32beBytes: number[] = [];
      for (const char of Array.from(content)) {
        const code = char.codePointAt(0)!;
        utf32beBytes.push(
          (code >> 24) & 0xff,
          (code >> 16) & 0xff,
          (code >> 8) & 0xff,
          code & 0xff,
        );
      }

      const utf32beContent = Buffer.from(utf32beBytes);
      const fullBuffer = Buffer.concat([utf32beBom, utf32beContent]);

      const filePath = path.join(testDir, 'utf32be-bom.txt');
      await fsPromises.writeFile(filePath, fullBuffer);

      const result = await readFileWithEncoding(filePath);
      expect(result).toBe(content);
    });

    it('should read file without BOM as UTF-8', async () => {
      const content = 'Hello, 世界!';
      const filePath = path.join(testDir, 'no-bom.txt');
      await fsPromises.writeFile(filePath, content, 'utf8');

      const result = await readFileWithEncoding(filePath);
      expect(result).toBe(content);
    });

    it('should handle empty file', async () => {
      const filePath = path.join(testDir, 'empty.txt');
      await fsPromises.writeFile(filePath, '');

      const result = await readFileWithEncoding(filePath);
      expect(result).toBe('');
    });
  });
});
