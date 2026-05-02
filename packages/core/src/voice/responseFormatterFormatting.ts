/**
 * @license
 * Copyright 2026 Google LLC
 * SPDX-License-Identifier: Apache-2.0
 */

/**
 * Abbreviates an absolute path to at most `depth` trailing segments,
 * prefixed with an ellipsis. Optionally converts `:line` suffix to `line N`.
 */
export function abbreviatePath(
  full: string,
  suffix: string | undefined,
  depth: number,
): string {
  const segments = full.split(/[/\\]/).filter(Boolean);
  const kept = segments.length > depth ? segments.slice(-depth) : segments;
  const abbreviated =
    segments.length > depth ? `\u2026/${kept.join('/')}` : full;

  if (!suffix) {
    return abbreviated;
  }

  const lineNum = suffix.split(':').filter(Boolean)[0];
  return `${abbreviated} line ${lineNum}`;
}

/**
 * Summarises a JSON string as "(JSON object with N keys)" or
 * "(JSON array with N items)", falling back to the original if parsing fails.
 */
function summariseJson(jsonStr: string): string {
  try {
    const parsed: unknown = JSON.parse(jsonStr);
    if (Array.isArray(parsed)) {
      return `(JSON array with ${parsed.length} item${parsed.length === 1 ? '' : 's'})`;
    }
    if (parsed !== null && typeof parsed === 'object') {
      const keys = Object.keys(parsed).length;
      return `(JSON object with ${keys} key${keys === 1 ? '' : 's'})`;
    }
  } catch {
    // Not valid JSON; leave as-is.
  }
  return jsonStr;
}

export function formatFencedCodeBody(
  body: string,
  jsonThreshold: number,
): string {
  const trimmed = body.trim();
  if (trimmed.length > jsonThreshold) {
    const summary = summariseJson(trimmed);
    if (summary !== trimmed) {
      return summary;
    }
  }
  return trimmed;
}
