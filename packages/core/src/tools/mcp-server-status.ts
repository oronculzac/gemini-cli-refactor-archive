/**
 * @license
 * Copyright 2025 Google LLC
 * SPDX-License-Identifier: Apache-2.0
 */

/**
 * Status values for an MCP server connection.
 * Extracted to a zero-import leaf so that utils/events.ts can reference the
 * client-update event payload type without importing tools/mcp-client.ts
 * (which would create a cycle through tool-registry.ts).
 */
export enum MCPServerStatus {
  /** Server is disconnected or experiencing errors */
  DISCONNECTED = 'disconnected',
  /** Server is actively disconnecting */
  DISCONNECTING = 'disconnecting',
  /** Server is in the process of connecting */
  CONNECTING = 'connecting',
  /** Server is connected and ready to use */
  CONNECTED = 'connected',
  /** Server is blocked via configuration and cannot be used */
  BLOCKED = 'blocked',
  /** Server is disabled and cannot be used */
  DISABLED = 'disabled',
}

/**
 * Minimal structural interface for an MCP client instance as observed via
 * the CoreEvent.McpClientUpdate event.  Consumers that only need to inspect
 * connection status should depend on this interface rather than the full
 * McpClient class.
 */
export type McpClientLike = { getStatus(): MCPServerStatus };
