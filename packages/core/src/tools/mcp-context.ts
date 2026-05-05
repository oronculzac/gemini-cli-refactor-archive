/**
 * @license
 * Copyright 2025 Google LLC
 * SPDX-License-Identifier: Apache-2.0
 */

import type { EnvironmentSanitizationConfig } from '../services/environmentSanitization.js';

/**
 * Interface for MCP operations that require configuration or diagnostic reporting.
 * This is implemented by the central Config class and can be mocked for testing
 * or used by the non-interactive CLI.
 *
 * Extracted to a zero-internal-cycle leaf so that mcp-tool.ts can depend on
 * this type without importing the full mcp-client.ts module (which would
 * create a cycle through tool-registry.ts).
 */
export interface McpContext {
  readonly sanitizationConfig: EnvironmentSanitizationConfig;
  emitMcpDiagnostic(
    severity: 'info' | 'warning' | 'error',
    message: string,
    error?: unknown,
    serverName?: string,
  ): void;
  setUserInteractedWithMcp?(): void;
  isTrustedFolder(): boolean;
  getPolicyEngine?(): {
    getRules(): ReadonlyArray<{
      toolName: string;
      mcpName?: string;
      source?: string;
    }>;
  };
}
