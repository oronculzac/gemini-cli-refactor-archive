/**
 * @license
 * Copyright 2025 Google LLC
 * SPDX-License-Identifier: Apache-2.0
 */

import { isNodeError, getErrorMessage } from './errors.js';
import { getNodeFsErrorMessage } from './nodeFsErrorMessages.js';

/**
 * Converts a Node.js filesystem error to a user-friendly message.
 *
 * @param error - The error to convert
 * @param defaultMessage - Optional default message if error cannot be interpreted
 * @returns A user-friendly error message
 */
export function getFsErrorMessage(
  error: unknown,
  defaultMessage = 'An unknown error occurred',
): string {
  if (error == null) {
    return defaultMessage;
  }

  if (isNodeError(error)) {
    return getNodeFsErrorMessage(error, defaultMessage);
  }

  // For non-Node errors, return the error message or string representation
  return getErrorMessage(error);
}
