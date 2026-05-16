/**
 * @license
 * Copyright 2026 Google LLC
 * SPDX-License-Identifier: Apache-2.0
 */

/**
 * Cross-boundary execution options shared by tool invocations.
 * The concrete shell execution config type is intentionally generic and
 * supplied by runtime owners.
 */
export interface ToolExecutionOptions<TShellExecutionConfig = unknown> {
  shellExecutionConfig?: TShellExecutionConfig;
  setExecutionIdCallback?: (executionId: number) => void;
}
