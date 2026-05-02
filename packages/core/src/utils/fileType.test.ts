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

import * as actualNodeFs from 'node:fs';
import fsPromises from 'node:fs/promises';
import path from 'node:path';
import os from 'node:os';

import mime from 'mime/lite';

import { isEmpty, isBinaryFile, detectFileType } from './fileType.js';

vi.mock('mime/lite', () => ({
  default: { getType: vi.fn() },
  getType: vi.fn(),
}));

const mockMimeGetType = mime.getType as Mock;

describe('fileType', () => {
  let tempRootDir: string;
  const originalProcessCwd = process.cwd;

  beforeEach(() => {
    vi.resetAllMocks();

    tempRootDir = actualNodeFs.mkdtempSync(
      path.join(os.tmpdir(), 'fileType-test-'),
    );
    process.cwd = vi.fn(() => tempRootDir);
  });

  afterEach(() => {
    if (actualNodeFs.existsSync(tempRootDir)) {
      actualNodeFs.rmSync(tempRootDir, { recursive: true, force: true });
    }
    process.cwd = originalProcessCwd;
    vi.restoreAllMocks();
  });

  describe('isEmpty', () => {
    it('should return false for a non-empty file', async () => {
      const testFile = path.join(tempRootDir, 'full.txt');
      actualNodeFs.writeFileSync(testFile, 'some content');
      expect(await isEmpty(testFile)).toBe(false);
    });

    it('should return true for an empty file', async () => {
      const testFile = path.join(tempRootDir, 'empty.txt');
      actualNodeFs.writeFileSync(testFile, '   ');
      expect(await isEmpty(testFile)).toBe(true);
    });

    it('should return true for a non-existent file (defensive)', async () => {
      const testFile = path.join(tempRootDir, 'ghost.txt');
      expect(await isEmpty(testFile)).toBe(true);
    });
  });

  describe('isBinaryFile', () => {
    let filePathForBinaryTest: string;

    beforeEach(() => {
      filePathForBinaryTest = path.join(tempRootDir, 'binaryCheck.tmp');
    });

    afterEach(() => {
      if (actualNodeFs.existsSync(filePathForBinaryTest)) {
        actualNodeFs.unlinkSync(filePathForBinaryTest);
      }
    });

    it('should return false for an empty file', async () => {
      actualNodeFs.writeFileSync(filePathForBinaryTest, '');
      expect(await isBinaryFile(filePathForBinaryTest)).toBe(false);
    });

    it('should return false for a typical text file', async () => {
      actualNodeFs.writeFileSync(
        filePathForBinaryTest,
        'Hello, world!\nThis is a test file with normal text content.',
      );
      expect(await isBinaryFile(filePathForBinaryTest)).toBe(false);
    });

    it('should return true for a file with many null bytes', async () => {
      const binaryContent = Buffer.from([
        0x48, 0x65, 0x00, 0x6c, 0x6f, 0x00, 0x00, 0x00, 0x00, 0x00,
      ]); // "He\0llo\0\0\0\0\0"
      actualNodeFs.writeFileSync(filePathForBinaryTest, binaryContent);
      expect(await isBinaryFile(filePathForBinaryTest)).toBe(true);
    });

    it('should return true for a file with high percentage of non-printable ASCII', async () => {
      const binaryContent = Buffer.from([
        0x41, 0x42, 0x01, 0x02, 0x03, 0x04, 0x05, 0x43, 0x44, 0x06,
      ]); // AB\x01\x02\x03\x04\x05CD\x06
      actualNodeFs.writeFileSync(filePathForBinaryTest, binaryContent);
      expect(await isBinaryFile(filePathForBinaryTest)).toBe(true);
    });

    it('should return false if file access fails (e.g., ENOENT)', async () => {
      // Ensure the file does not exist
      if (actualNodeFs.existsSync(filePathForBinaryTest)) {
        actualNodeFs.unlinkSync(filePathForBinaryTest);
      }
      expect(await isBinaryFile(filePathForBinaryTest)).toBe(false);
    });
  });

  describe('isBinaryFile with BOM awareness', () => {
    let testDir: string;

    beforeEach(async () => {
      testDir = await fsPromises.mkdtemp(
        path.join(await fsPromises.realpath(os.tmpdir()), 'fileType-bom-test-'),
      );
    });

    afterEach(async () => {
      if (testDir) {
        await fsPromises.rm(testDir, { recursive: true, force: true });
      }
    });

    it('should not treat UTF-8 BOM file as binary', async () => {
      const content = 'Hello, world!';
      const utf8Bom = Buffer.from([0xef, 0xbb, 0xbf]);
      const utf8Content = Buffer.from(content, 'utf8');
      const fullBuffer = Buffer.concat([utf8Bom, utf8Content]);

      const filePath = path.join(testDir, 'utf8-bom-test.txt');
      await fsPromises.writeFile(filePath, fullBuffer);

      const result = await isBinaryFile(filePath);
      expect(result).toBe(false);
    });

    it('should not treat UTF-16 LE BOM file as binary', async () => {
      const content = 'Hello, world!';
      const utf16leBom = Buffer.from([0xff, 0xfe]);
      const utf16leContent = Buffer.from(content, 'utf16le');
      const fullBuffer = Buffer.concat([utf16leBom, utf16leContent]);

      const filePath = path.join(testDir, 'utf16le-bom-test.txt');
      await fsPromises.writeFile(filePath, fullBuffer);

      const result = await isBinaryFile(filePath);
      expect(result).toBe(false);
    });

    it('should not treat UTF-16 BE BOM file as binary', async () => {
      const utf16beBom = Buffer.from([0xfe, 0xff]);
      // Simple ASCII in UTF-16 BE
      const utf16beContent = Buffer.from([
        0x00,
        0x48, // H
        0x00,
        0x65, // e
        0x00,
        0x6c, // l
        0x00,
        0x6c, // l
        0x00,
        0x6f, // o
        0x00,
        0x2c, // ,
        0x00,
        0x20, // space
        0x00,
        0x77, // w
        0x00,
        0x6f, // o
        0x00,
        0x72, // r
        0x00,
        0x6c, // l
        0x00,
        0x64, // d
        0x00,
        0x21, // !
      ]);
      const fullBuffer = Buffer.concat([utf16beBom, utf16beContent]);

      const filePath = path.join(testDir, 'utf16be-bom-test.txt');
      await fsPromises.writeFile(filePath, fullBuffer);

      const result = await isBinaryFile(filePath);
      expect(result).toBe(false);
    });

    it('should not treat UTF-32 LE BOM file as binary', async () => {
      const utf32leBom = Buffer.from([0xff, 0xfe, 0x00, 0x00]);
      const utf32leContent = Buffer.from([
        0x48,
        0x00,
        0x00,
        0x00, // H
        0x65,
        0x00,
        0x00,
        0x00, // e
        0x6c,
        0x00,
        0x00,
        0x00, // l
        0x6c,
        0x00,
        0x00,
        0x00, // l
        0x6f,
        0x00,
        0x00,
        0x00, // o
      ]);
      const fullBuffer = Buffer.concat([utf32leBom, utf32leContent]);

      const filePath = path.join(testDir, 'utf32le-bom-test.txt');
      await fsPromises.writeFile(filePath, fullBuffer);

      const result = await isBinaryFile(filePath);
      expect(result).toBe(false);
    });

    it('should not treat UTF-32 BE BOM file as binary', async () => {
      const utf32beBom = Buffer.from([0x00, 0x00, 0xfe, 0xff]);
      const utf32beContent = Buffer.from([
        0x00,
        0x00,
        0x00,
        0x48, // H
        0x00,
        0x00,
        0x00,
        0x65, // e
        0x00,
        0x00,
        0x00,
        0x6c, // l
        0x00,
        0x00,
        0x00,
        0x6c, // l
        0x00,
        0x00,
        0x00,
        0x6f, // o
      ]);
      const fullBuffer = Buffer.concat([utf32beBom, utf32beContent]);

      const filePath = path.join(testDir, 'utf32be-bom-test.txt');
      await fsPromises.writeFile(filePath, fullBuffer);

      const result = await isBinaryFile(filePath);
      expect(result).toBe(false);
    });

    it('should still treat actual binary file as binary', async () => {
      // PNG header + some binary data with null bytes
      const pngHeader = Buffer.from([
        0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a,
      ]);
      const binaryData = Buffer.from([
        0x00, 0x00, 0x00, 0x0d, 0x49, 0x48, 0x44, 0x52,
      ]); // IHDR chunk with nulls
      const fullContent = Buffer.concat([pngHeader, binaryData]);
      const filePath = path.join(testDir, 'test.png');
      await fsPromises.writeFile(filePath, fullContent);

      const result = await isBinaryFile(filePath);
      expect(result).toBe(true);
    });

    it('should treat file with null bytes (no BOM) as binary', async () => {
      const content = Buffer.from([
        0x48, 0x65, 0x6c, 0x6c, 0x6f, 0x00, 0x77, 0x6f, 0x72, 0x6c, 0x64,
      ]);
      const filePath = path.join(testDir, 'null-bytes.bin');
      await fsPromises.writeFile(filePath, content);

      const result = await isBinaryFile(filePath);
      expect(result).toBe(true);
    });
  });

  describe('detectFileType', () => {
    let filePathForDetectTest: string;

    beforeEach(() => {
      filePathForDetectTest = path.join(tempRootDir, 'detectType.tmp');
      // Default: create as a text file for isBinaryFile fallback
      actualNodeFs.writeFileSync(filePathForDetectTest, 'Plain text content');
    });

    afterEach(() => {
      if (actualNodeFs.existsSync(filePathForDetectTest)) {
        actualNodeFs.unlinkSync(filePathForDetectTest);
      }
      vi.restoreAllMocks(); // Restore spies on actualNodeFs
    });

    it('should detect typescript type by extension (ts, mts, cts, tsx)', async () => {
      expect(await detectFileType('file.ts')).toBe('text');
      expect(await detectFileType('file.test.ts')).toBe('text');
      expect(await detectFileType('file.mts')).toBe('text');
      expect(await detectFileType('vite.config.mts')).toBe('text');
      expect(await detectFileType('file.cts')).toBe('text');
      expect(await detectFileType('component.tsx')).toBe('text');
    });

    it.each([
      { type: 'image', file: 'file.png', mime: 'image/png' },
      { type: 'image', file: 'file.jpg', mime: 'image/jpeg' },
      { type: 'pdf', file: 'file.pdf', mime: 'application/pdf' },
      { type: 'binary', file: 'archive.zip', mime: 'application/zip' },
      { type: 'binary', file: 'app.exe', mime: 'application/octet-stream' },
    ])(
      'should detect $type type for $file by extension',
      async ({ file, mime, type }) => {
        mockMimeGetType.mockReturnValueOnce(mime);
        expect(await detectFileType(file)).toBe(type);
      },
    );

    it.each([
      { type: 'audio', ext: '.mp3', mime: 'audio/mpeg' },
      { type: 'video', ext: '.mp4', mime: 'video/mp4' },
    ])(
      'should detect $type type for binary files with $ext extension',
      async ({ type, ext, mime }) => {
        const filePath = path.join(tempRootDir, `test${ext}`);
        const binaryContent = Buffer.from([
          0x00, 0x00, 0x00, 0x00, 0x00, 0x00, 0x00, 0x00,
        ]);
        actualNodeFs.writeFileSync(filePath, binaryContent);

        mockMimeGetType.mockReturnValueOnce(mime);
        expect(await detectFileType(filePath)).toBe(type);

        actualNodeFs.unlinkSync(filePath);
      },
    );

    it('should detect svg type by extension', async () => {
      expect(await detectFileType('image.svg')).toBe('svg');
      expect(await detectFileType('image.icon.svg')).toBe('svg');
    });

    it('should use isBinaryFile for unknown extensions and detect as binary', async () => {
      mockMimeGetType.mockReturnValueOnce(false); // Unknown mime type
      // Create a file that isBinaryFile will identify as binary
      const binaryContent = Buffer.from([
        0x01, 0x02, 0x03, 0x04, 0x05, 0x06, 0x07, 0x08, 0x09, 0x0a,
      ]);
      actualNodeFs.writeFileSync(filePathForDetectTest, binaryContent);
      expect(await detectFileType(filePathForDetectTest)).toBe('binary');
    });

    it('should default to text if mime type is unknown and content is not binary', async () => {
      mockMimeGetType.mockReturnValueOnce(false); // Unknown mime type
      // filePathForDetectTest is already a text file by default from beforeEach
      expect(await detectFileType(filePathForDetectTest)).toBe('text');
    });

    it('should detect .adp files with XML content as text, not audio (#16888)', async () => {
      const adpFilePath = path.join(tempRootDir, 'test.adp');
      const xmlContent = `<?xml version="1.0" encoding="UTF-8"?>
<AdapterType Name="ATimeOut" Comment="Adapter for timed events">
  <InterfaceList>
    <EventInputs>
      <Event Name="TimeOut"/>
    </EventInputs>
  </InterfaceList>
</AdapterType>`;
      actualNodeFs.writeFileSync(adpFilePath, xmlContent);
      mockMimeGetType.mockReturnValueOnce('audio/adpcm');

      expect(await detectFileType(adpFilePath)).toBe('text');

      actualNodeFs.unlinkSync(adpFilePath);
    });
  });
});
