/**
 * @license
 * Copyright 2026 Google LLC
 * SPDX-License-Identifier: Apache-2.0
 */

/**
 * Supported decisions for forcing tool execution behavior.
 */
export type ForcedToolDecision = 'allow' | 'deny' | 'ask_user';

/**
 * Options for policy updates that can be customized by tool invocations.
 */
export interface PolicyUpdateOptions {
  argsPattern?: string;
  commandPrefix?: string | string[];
  mcpName?: string;
  toolName?: string;
  allowRedirection?: boolean;
}
