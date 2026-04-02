/**
 * @license
 * Copyright 2026 Google LLC
 * SPDX-License-Identifier: Apache-2.0
 */

import * as fs from 'node:fs/promises';

export const MEMORY_SECTION_HEADER = '## Gemini Added Memories';

/**
 * Ensures proper newline separation before appending content.
 */
function ensureNewlineSeparation(currentContent: string): string {
  if (currentContent.length === 0) return '';
  if (currentContent.endsWith('\n\n') || currentContent.endsWith('\r\n\r\n')) {
    return '';
  }
  if (currentContent.endsWith('\n') || currentContent.endsWith('\r\n')) {
    return '\n';
  }
  return '\n\n';
}

/**
 * Reads the current content of a memory file at the given path.
 */
export async function readMemoryFileContent(filePath: string): Promise<string> {
  try {
    return await fs.readFile(filePath, 'utf-8');
  } catch (err) {
    if (!(err instanceof Error) || !('code' in err) || err.code !== 'ENOENT') {
      throw err;
    }
    return '';
  }
}

/**
 * Computes the new content that would result from adding a memory entry.
 */
export function computeNewContent(
  currentContent: string,
  fact: string,
): string {
  // Sanitize to prevent markdown injection by collapsing to a single line.
  let processedText = fact.replace(/[\r\n]/g, ' ').trim();
  processedText = processedText.replace(/^(-+\s*)+/, '').trim();
  const newMemoryItem = `- ${processedText}`;

  const headerIndex = currentContent.indexOf(MEMORY_SECTION_HEADER);

  if (headerIndex === -1) {
    const separator = ensureNewlineSeparation(currentContent);
    return (
      currentContent +
      `${separator}${MEMORY_SECTION_HEADER}\n${newMemoryItem}\n`
    );
  }

  const startOfSectionContent = headerIndex + MEMORY_SECTION_HEADER.length;
  let endOfSectionIndex = currentContent.indexOf(
    '\n## ',
    startOfSectionContent,
  );
  if (endOfSectionIndex === -1) {
    endOfSectionIndex = currentContent.length;
  }

  const beforeSectionMarker = currentContent
    .substring(0, startOfSectionContent)
    .trimEnd();
  let sectionContent = currentContent
    .substring(startOfSectionContent, endOfSectionIndex)
    .trimEnd();
  const afterSectionMarker = currentContent.substring(endOfSectionIndex);

  sectionContent += `\n${newMemoryItem}`;
  return (
    `${beforeSectionMarker}\n${sectionContent.trimStart()}\n${afterSectionMarker}`.trimEnd() +
    '\n'
  );
}
