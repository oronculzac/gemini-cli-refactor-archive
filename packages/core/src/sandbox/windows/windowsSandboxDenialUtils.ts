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
  normalizePath?: (matchedPath: string) => string,
): void {
  for (const source of sources) {
    for (const match of source.matchAll(regex)) {
      const path = normalizePath ? normalizePath(match[1]) : match[1];
      filePaths.add(path);
    }
  }
}

/**
 * Windows-specific sandbox denial detection.
 * Extracts paths from "Access is denied" and related errors.
 */
export function parseWindowsSandboxDenials(
  result: ShellExecutionResult,
): ParsedSandboxDenial | undefined {
  const output = result.output || '';
  const errorOutput = result.error?.message;
  const combined = (output + ' ' + (errorOutput || '')).toLowerCase();

  const isFileDenial = [
    'access is denied',
    'access to the path',
    'unauthorizedaccessexception',
    '0x80070005',
    'eperm: operation not permitted',
  ].some((keyword) => combined.includes(keyword));

  const isNetworkDenial = [
    'eacces: permission denied',
    'an attempt was made to access a socket in a way forbidden by its access permissions',
    // 10013 is WSAEACCES
    '10013',
  ].some((keyword) => combined.includes(keyword));

  if (!isFileDenial && !isNetworkDenial) {
    return undefined;
  }

  const filePaths = new Set<string>();
  const sources = [output];
  if (errorOutput) {
    sources.push(errorOutput);
  }

  // Regex for Windows absolute paths (e.g., C:\Path or \\?\C:\Path)
  // Handles drive letters and potentially quoted paths.
  // We use two passes: one for quoted paths (which can contain spaces)
  // and one for unquoted paths (which end at common separators).

  // 1. Quoted paths: 'C:\Foo Bar' or "C:\Foo Bar"
  const quotedRegex = /['"]((?:\\\\(?:\?|\.)\\)?[a-zA-Z]:[\\/][^'"]+)['"]/g;
  addMatchedPaths(filePaths, sources, quotedRegex);

  // 2. Unquoted paths or paths in PowerShell error format: PermissionDenied: (C:\path:String)
  const generalRegex =
    /(?:^|[\s(])((?:\\\\(?:\?|\.)\\)?[a-zA-Z]:[\\/][^"'\s()<>|?*]+)/g;
  addMatchedPaths(filePaths, sources, generalRegex, (matchedPath) =>
    matchedPath.endsWith(':') ? matchedPath.slice(0, -1) : matchedPath,
  );

  return {
    network: isNetworkDenial || undefined,
    filePaths: filePaths.size > 0 ? Array.from(filePaths) : undefined,
  };
}
