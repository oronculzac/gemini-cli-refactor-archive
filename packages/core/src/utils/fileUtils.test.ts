/**
 * @license
 * Copyright 2025 Google LLC
 * SPDX-License-Identifier: Apache-2.0
 */

import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';

import * as actualNodeFs from 'node:fs'; // For setup/teardown
import fsPromises from 'node:fs/promises';
import path from 'node:path';
import os from 'node:os';

import {
  isWithinRoot,
  detectBOM,
  fileExists,
  getRealPath,
} from './fileUtils.js';

describe('fileUtils', () => {
  let tempRootDir: string;
  const originalProcessCwd = process.cwd;

  beforeEach(() => {
    vi.resetAllMocks(); // Reset all mocks

    tempRootDir = actualNodeFs.mkdtempSync(
      path.join(os.tmpdir(), 'fileUtils-test-'),
    );
    process.cwd = vi.fn(() => tempRootDir);
  });

  afterEach(() => {
    if (actualNodeFs.existsSync(tempRootDir)) {
      actualNodeFs.rmSync(tempRootDir, { recursive: true, force: true });
    }
    process.cwd = originalProcessCwd;
    vi.restoreAllMocks(); // Restore any spies
  });

  describe('isWithinRoot', () => {
    const defaultRoot = path.resolve('/project/root');

    it.each([
      {
        name: 'a path directly within the root',
        path: path.join(defaultRoot, 'file.txt'),
        expected: true,
      },
      {
        name: 'a path in a subdirectory within the root',
        path: path.join(defaultRoot, 'subdir', 'file.txt'),
        expected: true,
      },
      { name: 'the root path itself', path: defaultRoot, expected: true },
      {
        name: 'a path with a trailing slash',
        path: path.join(defaultRoot, 'file.txt') + path.sep,
        expected: true,
      },
      {
        name: 'the root path with a trailing slash',
        path: defaultRoot + path.sep,
        expected: true,
      },
      {
        name: 'a sub-path of the path to check',
        path: path.resolve('/project/root/sub'),
        root: path.resolve('/project/root'),
        expected: true,
      },
      {
        name: 'a path outside the root',
        path: path.resolve('/project/other', 'file.txt'),
        expected: false,
      },
      {
        name: 'an unrelated path',
        path: path.resolve('/unrelated', 'file.txt'),
        expected: false,
      },
      {
        name: 'a path that only partially matches the root prefix',
        path: path.resolve('/project/root-but-actually-different'),
        expected: false,
      },
      {
        name: 'a root path that is a sub-path of the path to check',
        path: path.resolve('/project/root'),
        root: path.resolve('/project/root/sub'),
        expected: false,
      },
      {
        name: 'a POSIX path inside',
        path: '/project/root/file.txt',
        root: '/project/root',
        expected: true,
      },
      {
        name: 'a POSIX path outside',
        path: '/project/other/file.txt',
        root: '/project/root',
        expected: false,
      },
    ])(
      'should return $expected for $name',
      ({ path: testPath, root, expected }) => {
        expect(isWithinRoot(testPath, root || defaultRoot)).toBe(expected);
      },
    );
  });

  describe('getRealPath', () => {
    it('should resolve a real path for an existing file', () => {
      const testFile = path.join(tempRootDir, 'real.txt');
      actualNodeFs.writeFileSync(testFile, 'content');
      expect(getRealPath(testFile)).toBe(actualNodeFs.realpathSync(testFile));
    });

    it('should return absolute resolved path for a non-existent file', () => {
      const ghostFile = path.join(tempRootDir, 'ghost.txt');
      expect(getRealPath(ghostFile)).toBe(path.resolve(ghostFile));
    });

    it('should resolve symbolic links', () => {
      const targetFile = path.join(tempRootDir, 'target.txt');
      const linkFile = path.join(tempRootDir, 'link.txt');
      actualNodeFs.writeFileSync(targetFile, 'content');
      actualNodeFs.symlinkSync(targetFile, linkFile);

      expect(getRealPath(linkFile)).toBe(actualNodeFs.realpathSync(targetFile));
    });
  });

  describe('fileExists', () => {
    it('should return true if the file exists', async () => {
      const testFile = path.join(tempRootDir, 'exists.txt');
      actualNodeFs.writeFileSync(testFile, 'content');
      await expect(fileExists(testFile)).resolves.toBe(true);
    });

    it('should return false if the file does not exist', async () => {
      const testFile = path.join(tempRootDir, 'does-not-exist.txt');
      await expect(fileExists(testFile)).resolves.toBe(false);
    });

    it('should return true for a directory that exists', async () => {
      const testDir = path.join(tempRootDir, 'exists-dir');
      actualNodeFs.mkdirSync(testDir);
      await expect(fileExists(testDir)).resolves.toBe(true);
    });
  });

  describe('BOM detection and encoding', () => {
    let testDir: string;

    beforeEach(async () => {
      testDir = await fsPromises.mkdtemp(
        path.join(
          await fsPromises.realpath(os.tmpdir()),
          'fileUtils-bom-test-',
        ),
      );
    });

    afterEach(async () => {
      if (testDir) {
        await fsPromises.rm(testDir, { recursive: true, force: true });
      }
    });

    describe('detectBOM', () => {
      it('should detect UTF-8 BOM', () => {
        const buf = Buffer.from([
          0xef, 0xbb, 0xbf, 0x48, 0x65, 0x6c, 0x6c, 0x6f,
        ]);
        const result = detectBOM(buf);
        expect(result).toEqual({ encoding: 'utf8', bomLength: 3 });
      });

      it('should detect UTF-16 LE BOM', () => {
        const buf = Buffer.from([0xff, 0xfe, 0x48, 0x00, 0x65, 0x00]);
        const result = detectBOM(buf);
        expect(result).toEqual({ encoding: 'utf16le', bomLength: 2 });
      });

      it('should detect UTF-16 BE BOM', () => {
        const buf = Buffer.from([0xfe, 0xff, 0x00, 0x48, 0x00, 0x65]);
        const result = detectBOM(buf);
        expect(result).toEqual({ encoding: 'utf16be', bomLength: 2 });
      });

      it('should detect UTF-32 LE BOM', () => {
        const buf = Buffer.from([
          0xff, 0xfe, 0x00, 0x00, 0x48, 0x00, 0x00, 0x00,
        ]);
        const result = detectBOM(buf);
        expect(result).toEqual({ encoding: 'utf32le', bomLength: 4 });
      });

      it('should detect UTF-32 BE BOM', () => {
        const buf = Buffer.from([
          0x00, 0x00, 0xfe, 0xff, 0x00, 0x00, 0x00, 0x48,
        ]);
        const result = detectBOM(buf);
        expect(result).toEqual({ encoding: 'utf32be', bomLength: 4 });
      });

      it('should return null for no BOM', () => {
        const buf = Buffer.from([0x48, 0x65, 0x6c, 0x6c, 0x6f]);
        const result = detectBOM(buf);
        expect(result).toBeNull();
      });

      it('should return null for empty buffer', () => {
        const buf = Buffer.alloc(0);
        const result = detectBOM(buf);
        expect(result).toBeNull();
      });

      it('should return null for partial BOM', () => {
        const buf = Buffer.from([0xef, 0xbb]); // Incomplete UTF-8 BOM
        const result = detectBOM(buf);
        expect(result).toBeNull();
      });
    });
  });
});
