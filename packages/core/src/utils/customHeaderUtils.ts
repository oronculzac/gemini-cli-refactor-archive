/**
 * @license
 * Copyright 2025 Google LLC
 * SPDX-License-Identifier: Apache-2.0
 */

/**
 * Parses custom headers and returns a map of key/value pairs.
 */
const HEADER_ENTRY_SEPARATOR = /,(?=\s*[^,:]+:)/;

export function parseCustomHeaders(
  envValue: string | undefined,
): Record<string, string> {
  const headers: Record<string, string> = {};
  if (!envValue) {
    return headers;
  }

  for (const entry of envValue.split(HEADER_ENTRY_SEPARATOR)) {
    const parsedHeader = parseHeaderEntry(entry);
    if (!parsedHeader) {
      continue;
    }

    const [name, value] = parsedHeader;
    headers[name] = value;
  }

  return headers;
}

function parseHeaderEntry(entry: string): [string, string] | undefined {
  const trimmedEntry = entry.trim();
  if (!trimmedEntry) {
    return undefined;
  }

  const separatorIndex = trimmedEntry.indexOf(':');
  if (separatorIndex === -1) {
    return undefined;
  }

  const name = trimmedEntry.slice(0, separatorIndex).trim();
  if (!name) {
    return undefined;
  }

  const value = trimmedEntry.slice(separatorIndex + 1).trim();
  return [name, value];
}
