/**
 * @license
 * Copyright 2026 Google LLC
 * SPDX-License-Identifier: Apache-2.0
 */

import type { Content } from '@google/genai';

interface ErrorReportData {
  error: { message: string; stack?: string } | { message: string };
  context?: unknown;
  additionalInfo?: Record<string, unknown>;
}

export type ErrorReportContext =
  | Content[]
  | Record<string, unknown>
  | unknown[];

export function getErrorToReport(
  error: Error | unknown,
): ErrorReportData['error'] {
  if (error instanceof Error) {
    return { message: error.message, stack: error.stack };
  }

  if (typeof error === 'object' && error !== null && 'message' in error) {
    return {
      message: String((error as { message: unknown }).message),
    };
  }

  return { message: String(error) };
}

export function createReportContent(
  errorToReport: ErrorReportData['error'],
  context?: ErrorReportContext,
): ErrorReportData {
  return context ? { error: errorToReport, context } : { error: errorToReport };
}
