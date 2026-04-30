/**
 * @license
 * Copyright 2026 Google LLC
 * SPDX-License-Identifier: Apache-2.0
 */

export type A2AAgentErrorClassification =
  | { kind: 'connection' }
  | { kind: 'not-found' }
  | { kind: 'auth'; statusCode: 401 | 403 };

/** Shape of an error-like object in a cause chain (Error, HTTP response, or plain object). */
interface ErrorLikeObject {
  message?: string;
  code?: string;
  status?: number;
  statusCode?: number;
  cause?: unknown;
}

/** Type guard for objects that may carry error metadata (message, code, status, cause). */
function isErrorLikeObject(val: unknown): val is ErrorLikeObject {
  return typeof val === 'object' && val !== null;
}

/**
 * Collects all error messages from an error's cause chain into a single string
 * for pattern matching. This is necessary because the A2A SDK and Node's fetch
 * often wrap the real error (e.g. HTTP status) deep inside nested causes.
 */
function collectErrorMessages(error: unknown): string {
  const parts: string[] = [];
  let current: unknown = error;
  let depth = 0;
  const maxDepth = 10;

  while (current && depth < maxDepth) {
    if (isErrorLikeObject(current)) {
      // Save reference before instanceof narrows the type from ErrorLikeObject to Error.
      const obj = current;

      if (current instanceof Error) {
        parts.push(current.message);
      } else if (typeof obj.message === 'string') {
        parts.push(obj.message);
      }

      if (typeof obj.code === 'string') {
        parts.push(obj.code);
      }

      if (typeof obj.status === 'number') {
        parts.push(String(obj.status));
      } else if (typeof obj.statusCode === 'number') {
        parts.push(String(obj.statusCode));
      }

      current = obj.cause;
    } else if (typeof current === 'string') {
      parts.push(current);
      break;
    } else {
      parts.push(String(current));
      break;
    }
    depth++;
  }

  return parts.join(' ');
}

function hasConnectionErrorCode(fullErrorText: string): boolean {
  return /\b(ECONNREFUSED|ENOTFOUND|EHOSTUNREACH|ETIMEDOUT)\b/i.test(
    fullErrorText,
  );
}

function getAgentCardAuthStatus(fullErrorText: string): 401 | 403 | undefined {
  if (/\b401\b|unauthorized/i.test(fullErrorText)) {
    return 401;
  }

  if (/\b403\b|forbidden/i.test(fullErrorText)) {
    return 403;
  }

  return undefined;
}

export function classifyA2AAgentError(
  error: unknown,
): A2AAgentErrorClassification {
  const fullErrorText = collectErrorMessages(error);

  if (hasConnectionErrorCode(fullErrorText)) {
    return { kind: 'connection' };
  }

  if (/\b404\b|\bnot[\s_-]?found\b/i.test(fullErrorText)) {
    return { kind: 'not-found' };
  }

  const authStatus = getAgentCardAuthStatus(fullErrorText);
  if (authStatus) {
    return { kind: 'auth', statusCode: authStatus };
  }

  return { kind: 'connection' };
}
