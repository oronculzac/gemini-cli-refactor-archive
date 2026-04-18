/**
 * @license
 * Copyright 2025 Google LLC
 * SPDX-License-Identifier: Apache-2.0
 */

import { describe, it, expect } from 'vitest';
import { getProgrammingLanguage } from './telemetry-utils.js';

describe('getProgrammingLanguage', () => {
  type ProgrammingLanguageTestCase = {
    name: string;
    args: Record<string, unknown>;
    expected: string | undefined;
  };

  it.each<ProgrammingLanguageTestCase>([
    {
      name: 'file_path is present',
      args: { file_path: 'src/test.ts' },
      expected: 'typescript',
    },
    {
      name: 'absolute_path is present',
      args: { absolute_path: 'src/test.py' },
      expected: 'python',
    },
    { name: 'path is present', args: { path: 'src/test.go' }, expected: 'go' },
    {
      name: 'no file path is present',
      args: {},
      expected: undefined,
    },
    {
      name: 'unknown file extensions',
      args: { file_path: 'src/test.unknown' },
      expected: undefined,
    },
    {
      name: 'files with no extension',
      args: { file_path: 'src/test' },
      expected: undefined,
    },
    {
      name: 'file_path takes precedence over path and absolute_path',
      args: {
        file_path: 'src/test.ts',
        path: 'src/test.go',
        absolute_path: 'src/test.py',
      },
      expected: 'typescript',
    },
    {
      name: 'non-string file path values are ignored',
      args: { file_path: 123 },
      expected: undefined,
    },
    {
      name: 'truthy non-string file_path does not fall through to path',
      args: { file_path: 123, path: 'src/test.go' },
      expected: undefined,
    },
  ])('should return $expected when $name', ({ args, expected }) => {
    const language = getProgrammingLanguage(args);
    expect(language).toBe(expected);
  });
});
