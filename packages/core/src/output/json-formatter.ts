/**
 * @license
 * Copyright 2025 Google LLC
 * SPDX-License-Identifier: Apache-2.0
 */

import stripAnsi from 'strip-ansi';
import type { SessionMetrics } from '../telemetry/uiTelemetry.js';
import type { JsonError, JsonOutput } from './types.js';

function hasErrorCode(code?: string | number): code is string | number {
  return code !== undefined;
}

function createJsonError(error: Error, code?: string | number): JsonError {
  return {
    type: error.constructor.name,
    message: stripAnsi(error.message),
    ...(hasErrorCode(code) && { code }),
  };
}

export class JsonFormatter {
  format(
    sessionId?: string,
    response?: string,
    stats?: SessionMetrics,
    error?: JsonError,
  ): string {
    const output: JsonOutput = {};

    if (sessionId) {
      output.session_id = sessionId;
    }

    if (response !== undefined) {
      output.response = stripAnsi(response);
    }

    if (stats) {
      output.stats = stats;
    }

    if (error) {
      output.error = error;
    }

    return JSON.stringify(output, null, 2);
  }

  formatError(
    error: Error,
    code?: string | number,
    sessionId?: string,
  ): string {
    const jsonError = createJsonError(error, code);

    return this.format(sessionId, undefined, undefined, jsonError);
  }
}
