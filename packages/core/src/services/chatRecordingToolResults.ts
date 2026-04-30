/**
 * @license
 * Copyright 2025 Google LLC
 * SPDX-License-Identifier: Apache-2.0
 */

import type { Content, Part } from '@google/genai';

export function buildToolResultPartsMap(
  history: readonly Content[],
): Map<string, Part[]> {
  const partsMap = new Map<string, Part[]>();
  for (const content of history) {
    if (content.role !== 'user' || !content.parts) {
      continue;
    }

    const callIds = content.parts
      .map((part) => part.functionResponse?.id)
      .filter((id): id is string => !!id);

    if (callIds.length === 0) {
      continue;
    }

    // Use the first ID as a seed to capture any "leading" non-ID parts
    // in this specific content block.
    let currentCallId = callIds[0];
    for (const part of content.parts) {
      if (part.functionResponse?.id) {
        currentCallId = part.functionResponse.id;
      }

      if (!partsMap.has(currentCallId)) {
        partsMap.set(currentCallId, []);
      }
      partsMap.get(currentCallId)!.push(part);
    }
  }

  return partsMap;
}
