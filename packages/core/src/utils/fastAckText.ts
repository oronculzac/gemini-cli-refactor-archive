/**
 * @license
 * Copyright 2026 Google LLC
 * SPDX-License-Identifier: Apache-2.0
 */

const INPUT_TRUNCATION_SUFFIX = '\n...[truncated]';

/**
 * Normalizes whitespace in a string and trims it.
 */
export function normalizeSpace(text: string): string {
  return text.replace(/\s+/g, ' ').trim();
}

/**
 * Wraps user input in XML-like tags to mitigate prompt injection.
 */
export function wrapInput(input: string): string {
  return `<user_input>\n${input}\n</user_input>`;
}

export function buildSteeringFallbackMessage(hintText: string): string {
  const normalized = normalizeSpace(hintText);
  if (!normalized) {
    return 'Understood. Adjusting the plan.';
  }
  if (safeLength(normalized) <= 64) {
    return `Understood. ${normalized}`;
  }
  return `Understood. ${safeSlice(normalized, 0, 61)}...`;
}

export function truncateFastAckInput(
  input: string,
  maxInputChars: number,
): string {
  const suffixLength = safeLength(INPUT_TRUNCATION_SUFFIX);
  if (safeLength(input) <= maxInputChars) {
    return input;
  }

  if (!canAppendInputTruncationSuffix(maxInputChars, suffixLength)) {
    return safeSlice(input, 0, Math.max(maxInputChars, 0));
  }

  const keepChars = maxInputChars - suffixLength;
  return safeSlice(input, 0, keepChars) + INPUT_TRUNCATION_SUFFIX;
}

export function truncateFastAckOutput(
  output: string,
  maxOutputChars: number,
): string {
  if (maxOutputChars <= 0 || safeLength(output) <= maxOutputChars) {
    return output;
  }

  return safeSlice(output, 0, maxOutputChars).trimEnd();
}

function canAppendInputTruncationSuffix(
  maxInputChars: number,
  suffixLength: number,
): boolean {
  return maxInputChars > suffixLength;
}

/**
 * Grapheme-aware slice.
 */
function safeSlice(text: string, start: number, end?: number): string {
  const segmenter = new Intl.Segmenter(undefined, { granularity: 'grapheme' });
  const segments = Array.from(segmenter.segment(text));
  return segments
    .slice(start, end)
    .map((s) => s.segment)
    .join('');
}

/**
 * Grapheme-aware length.
 */
function safeLength(text: string): number {
  const segmenter = new Intl.Segmenter(undefined, { granularity: 'grapheme' });
  let count = 0;
  for (const _ of segmenter.segment(text)) {
    count++;
  }
  return count;
}
