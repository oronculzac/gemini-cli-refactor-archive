/**
 * @license
 * Copyright 2025 Google LLC
 * SPDX-License-Identifier: Apache-2.0
 */

import type { AccountSuspendedError } from './errorClasses.js';
import {
  toFriendlyError as normalizeError,
  getFriendlyErrorMessage,
  isAccountSuspendedError as checkAccountSuspended,
  isAuthenticationError as checkAuthentication,
} from './errorNormalization.js';

export {
  FatalError,
  FatalAuthenticationError,
  FatalInputError,
  FatalSandboxError,
  FatalConfigError,
  FatalTurnLimitedError,
  FatalToolExecutionError,
  FatalCancellationError,
  CanceledError,
  ForbiddenError,
  AccountSuspendedError,
  UnauthorizedError,
  BadRequestError,
  ChangeAuthRequestedError,
} from './errorClasses.js';

export { toFriendlyError } from './errorNormalization.js';

export function isAccountSuspendedError(
  error: unknown,
): AccountSuspendedError | null {
  return checkAccountSuspended(error);
}

export function isAuthenticationError(error: unknown): boolean {
  return checkAuthentication(error, getErrorMessage);
}

export function isNodeError(error: unknown): error is NodeJS.ErrnoException {
  return error instanceof Error && 'code' in error;
}

/**
 * Checks if an error is an AbortError.
 */
export function isAbortError(error: unknown): boolean {
  return error instanceof Error && error.name === 'AbortError';
}

export function getErrorMessage(error: unknown): string {
  const friendlyError = normalizeError(error);
  const message = getFriendlyErrorMessage(friendlyError);
  if (message !== undefined) {
    return message;
  }
  try {
    return String(friendlyError);
  } catch {
    return 'Failed to get error details';
  }
}

export function getErrorType(error: unknown): string {
  if (!(error instanceof Error)) return 'unknown';
  return stripBundlerErrorNamePrefix(getEffectiveErrorTypeName(error));
}

function getEffectiveErrorTypeName(error: Error): string {
  // Use the constructor name if the standard error name is missing or generic.
  if (error.name && error.name !== 'Error') {
    return error.name;
  }

  return error.constructor?.name ?? 'Error';
}

function stripBundlerErrorNamePrefix(name: string): string {
  // Strip leading underscore from error names. Bundlers like esbuild sometimes
  // rename classes to avoid scope collisions.
  return name.replace(/^_+/, '');
}
