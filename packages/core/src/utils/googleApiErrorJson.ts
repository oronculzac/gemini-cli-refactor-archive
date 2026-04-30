/**
 * @license
 * Copyright 2025 Google LLC
 * SPDX-License-Identifier: Apache-2.0
 */

/**
 * Sanitize a JSON string before parsing to handle known SSE stream corruption.
 * SSE stream parsing can inject stray commas. The observed pattern is a comma
 * at the end of one line followed by a stray comma on the next line, e.g.:
 *   `"domain": "cloudcode-pa.googleapis.com",\n ,       "metadata": {`
 * This collapses duplicate commas, possibly separated by whitespace/newlines,
 * into a single comma while preserving the whitespace.
 */
const DUPLICATE_COMMA_PATTERN = /,(\s*),/g;

function collapseDuplicateCommas(jsonStr: string): string {
  return jsonStr.replace(DUPLICATE_COMMA_PATTERN, ',$1');
}

export function sanitizeGoogleApiErrorJson(jsonStr: string): string {
  // Loop to handle cases like `,,,` which otherwise become `,,` in one pass.
  let prev: string;
  do {
    prev = jsonStr;
    jsonStr = collapseDuplicateCommas(jsonStr);
  } while (jsonStr !== prev);
  return jsonStr;
}

// eslint-disable-next-line @typescript-eslint/no-explicit-any
export function parseGoogleApiErrorJson(jsonStr: string): any {
  return JSON.parse(sanitizeGoogleApiErrorJson(jsonStr));
}
