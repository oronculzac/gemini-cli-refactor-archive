/**
 * @license
 * Copyright 2026 Google LLC
 * SPDX-License-Identifier: Apache-2.0
 */

/**
 * Represents the expected JSON Schema structure for tool parameters.
 */
export interface ToolParameterSchema {
  type: string;
  properties?: unknown;
  [key: string]: unknown;
}
