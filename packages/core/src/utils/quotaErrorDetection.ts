/**
 * @license
 * Copyright 2025 Google LLC
 * SPDX-License-Identifier: Apache-2.0
 */

export interface ApiError {
  error: {
    code: number;
    message: string;
    status: string;
    details: unknown[];
  };
}

type StructuredErrorLike = {
  message: string;
  status?: number;
};

export function isApiError(error: unknown): error is ApiError {
  return (
    typeof error === 'object' &&
    error !== null &&
    'error' in error &&
    // eslint-disable-next-line @typescript-eslint/no-unsafe-type-assertion
    typeof (error as ApiError).error === 'object' &&
    // eslint-disable-next-line @typescript-eslint/no-unsafe-type-assertion
    'message' in (error as ApiError).error
  );
}

export function isStructuredError(
  error: unknown,
): error is StructuredErrorLike {
  return (
    typeof error === 'object' &&
    error !== null &&
    'message' in error &&
    typeof error.message === 'string'
  );
}
