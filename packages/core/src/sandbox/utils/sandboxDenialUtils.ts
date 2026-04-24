/**
 * @license
 * Copyright 2026 Google LLC
 * SPDX-License-Identifier: Apache-2.0
 */

import { type ParsedSandboxDenial } from '../../services/sandboxManager.js';
import type { ShellExecutionResult } from '../../services/shellExecutionService.js';

function addMatchedPaths(
  filePaths: Set<string>,
  sources: string[],
  regex: RegExp,
  shouldInclude: (matchedPath: string) => boolean = () => true,
): void {
  for (const source of sources) {
    regex.lastIndex = 0;
    let match;
    while ((match = regex.exec(source)) !== null) {
      const path = match[1];
      if (path && shouldInclude(path)) {
        filePaths.add(path);
      }
    }
  }
}

/**
 * Common POSIX-style sandbox denial detection.
 * Used by macOS and Linux sandbox managers.
 */
export function parsePosixSandboxDenials(
  result: ShellExecutionResult,
): ParsedSandboxDenial | undefined {
  const output = result.output || '';
  const errorOutput = result.error?.message;
  const combined = (output + ' ' + (errorOutput || '')).toLowerCase();

  const isFileDenial = [
    'operation not permitted',
    'vim:e303',
    'should be read/write',
    'sandbox_apply',
    'sandbox: ',
  ].some((keyword) => combined.includes(keyword));

  const isNetworkDenial = [
    'error connecting to',
    'network is unreachable',
    'could not resolve host',
    'connection refused',
    'no address associated with hostname',
  ].some((keyword) => combined.includes(keyword));

  if (!isFileDenial && !isNetworkDenial) {
    return undefined;
  }

  const filePaths = new Set<string>();
  const sources = errorOutput ? [output, errorOutput] : [output];

  // Extract denied paths (POSIX absolute paths)
  const regex =
    /(?:^|\s)['"]?(\/[\w.-/]+)['"]?:\s*[Oo]peration not permitted/gi;
  addMatchedPaths(filePaths, sources, regex);

  // Fallback heuristic: look for any absolute path in the output if it was a file denial
  if (isFileDenial && filePaths.size === 0) {
    const fallbackRegex =
      /(?:^|[\s"'[\]])(\/[a-zA-Z0-9_.-]+(?:\/[a-zA-Z0-9_.-]+)+)(?:$|[\s"'[\]:])/gi;
    addMatchedPaths(
      filePaths,
      sources,
      fallbackRegex,
      (path) => !path.startsWith('/bin/') && !path.startsWith('/usr/bin/'),
    );
  }

  return {
    network: isNetworkDenial || undefined,
    filePaths: filePaths.size > 0 ? Array.from(filePaths) : undefined,
  };
}
