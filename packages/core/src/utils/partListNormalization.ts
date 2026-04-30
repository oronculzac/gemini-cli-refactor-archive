/**
 * @license
 * Copyright 2026 Google LLC
 * SPDX-License-Identifier: Apache-2.0
 */

import { type Part, type PartListUnion } from '@google/genai';

function normalizePart(part: string | Part): Part {
  return typeof part === 'string' ? { text: part } : part;
}

export function ensurePartArray(content: PartListUnion): Part[] {
  if (Array.isArray(content)) {
    return content.map(normalizePart);
  }
  if (typeof content === 'string') {
    return [normalizePart(content)];
  }
  return [content];
}
