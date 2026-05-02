/**
 * @license
 * Copyright 2025 Google LLC
 * SPDX-License-Identifier: Apache-2.0
 */

import { isApiError, isStructuredError } from './quotaErrorDetection.js';
import { DEFAULT_GEMINI_FLASH_MODEL } from '../config/models.js';
import type { UserTierId } from '../code_assist/types.js';
import { AuthType } from '../core/contentGeneratorTypes.js';

const RATE_LIMIT_ERROR_MESSAGE_USE_GEMINI =
  '\nPlease wait and try again later. To increase your limits, request a quota increase through AI Studio, or switch to another /auth method';
const RATE_LIMIT_ERROR_MESSAGE_VERTEX =
  '\nPlease wait and try again later. To increase your limits, request a quota increase through Vertex, or switch to another /auth method';

const getRateLimitErrorMessageDefault = (
  fallbackModel: string = DEFAULT_GEMINI_FLASH_MODEL,
) =>
  `\nPossible quota limitations in place or slow response times detected. Switching to the ${fallbackModel} model for the rest of this session.`;

function getRateLimitMessageForAuthType(
  authType?: AuthType,
): string | undefined {
  if (!authType) {
    return undefined;
  }

  const rateLimitMessagesByAuthType: Partial<Record<AuthType, string>> = {
    [AuthType.USE_GEMINI]: RATE_LIMIT_ERROR_MESSAGE_USE_GEMINI,
    [AuthType.USE_VERTEX_AI]: RATE_LIMIT_ERROR_MESSAGE_VERTEX,
  };

  return rateLimitMessagesByAuthType[authType];
}

function getRateLimitMessage(
  authType?: AuthType,
  fallbackModel?: string,
): string {
  return (
    getRateLimitMessageForAuthType(authType) ??
    getRateLimitErrorMessageDefault(fallbackModel)
  );
}

function appendRateLimitMessage(
  text: string,
  statusCode: number | undefined,
  authType?: AuthType,
  fallbackModel?: string,
): string {
  if (statusCode !== 429) {
    return text;
  }

  return `${text}${getRateLimitMessage(authType, fallbackModel)}`;
}

function getNestedApiErrorMessage(message: string): string {
  try {
    const nestedError = JSON.parse(message) as unknown;
    if (isApiError(nestedError)) {
      return nestedError.error.message;
    }
  } catch (_e) {
    // It's not a nested JSON error, so we just use the message as is.
  }

  return message;
}

export function parseAndFormatApiError(
  error: unknown,
  authType?: AuthType,
  userTier?: UserTierId,
  currentModel?: string,
  fallbackModel?: string,
): string {
  if (isStructuredError(error)) {
    return appendRateLimitMessage(
      `[API Error: ${error.message}]`,
      error.status,
      authType,
      fallbackModel,
    );
  }

  // The error message might be a string containing a JSON object.
  if (typeof error === 'string') {
    const jsonStart = error.indexOf('{');
    if (jsonStart === -1) {
      return `[API Error: ${error}]`; // Not a JSON error, return as is.
    }

    const jsonString = error.substring(jsonStart);

    try {
      const parsedError = JSON.parse(jsonString) as unknown;
      if (isApiError(parsedError)) {
        const finalMessage = getNestedApiErrorMessage(
          parsedError.error.message,
        );
        return appendRateLimitMessage(
          `[API Error: ${finalMessage} (Status: ${parsedError.error.status})]`,
          parsedError.error.code,
          authType,
          fallbackModel,
        );
      }
    } catch (_e) {
      // Not a valid JSON, fall through and return the original message.
    }
    return `[API Error: ${error}]`;
  }

  return '[API Error: An unknown error occurred.]';
}
