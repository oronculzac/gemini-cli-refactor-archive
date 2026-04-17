/**
 * @license
 * Copyright 2025 Google LLC
 * SPDX-License-Identifier: Apache-2.0
 */

export interface HttpError extends Error {
  status?: number;
}

function getNumericStatus(source: unknown): number | undefined {
  if (
    typeof source === 'object' &&
    source !== null &&
    'status' in source &&
    typeof source.status === 'number'
  ) {
    return source.status;
  }

  return undefined;
}

/**
 * Extracts the HTTP status code from an error object.
 * @param error The error object.
 * @returns The HTTP status code, or undefined if not found.
 */
export function getErrorStatus(error: unknown): number | undefined {
  const directStatus = getNumericStatus(error);
  if (directStatus !== undefined) {
    return directStatus;
  }

  if (typeof error === 'object' && error !== null) {
    // Check for error.response.status (common in axios errors)
    if (
      'response' in error &&
      typeof (error as { response?: unknown }).response === 'object' &&
      (error as { response?: unknown }).response !== null
    ) {
      const response =
        // eslint-disable-next-line @typescript-eslint/no-unsafe-type-assertion
        (error as { response: { status?: unknown; headers?: unknown } })
          .response;
      const responseStatus = getNumericStatus(response);
      if (responseStatus !== undefined) {
        return responseStatus;
      }
    }
  }
  return undefined;
}

export class ModelNotFoundError extends Error {
  code: number;
  constructor(message: string, code?: number) {
    super(message);
    this.name = 'ModelNotFoundError';
    this.code = code ? code : 404;
  }
}
