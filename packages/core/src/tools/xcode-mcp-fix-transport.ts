/**
 * @license
 * Copyright 2025 Google LLC
 * SPDX-License-Identifier: Apache-2.0
 */

import type { Transport } from '@modelcontextprotocol/sdk/shared/transport.js';
import type {
  JSONRPCMessage,
  JSONRPCResponse,
} from '@modelcontextprotocol/sdk/types.js';
import { EventEmitter } from 'node:events';

type ToolResultContentItem = {
  type?: unknown;
  text?: unknown;
};

type ToolResultLike = {
  content?: unknown;
  structuredContent?: unknown;
};

function isNonEmptyContentList(
  value: unknown,
): value is [unknown, ...unknown[]] {
  return Array.isArray(value) && value.length > 0;
}

function isToolResultLike(value: unknown): value is ToolResultLike {
  return !!value && typeof value === 'object' && !Array.isArray(value);
}

function isToolResultContentItem(
  value: unknown,
): value is ToolResultContentItem {
  return !!value && typeof value === 'object' && !Array.isArray(value);
}

function getStructuredContentFromTextResult(
  result: ToolResultLike,
): unknown | undefined {
  if (result.structuredContent || !isNonEmptyContentList(result.content)) {
    return undefined;
  }

  const [firstItem] = result.content;
  if (
    !isToolResultContentItem(firstItem) ||
    firstItem.type !== 'text' ||
    typeof firstItem.text !== 'string'
  ) {
    return undefined;
  }

  try {
    return JSON.parse(firstItem.text) as unknown;
  } catch {
    return undefined;
  }
}

/**
 * A wrapper transport that intercepts messages from Xcode's mcpbridge and fixes
 * non-compliant responses.
 *
 * Issue: Xcode 26.3's mcpbridge returns tool results in `content` but misses
 * `structuredContent` when the tool has an output schema.
 *
 * Fix: Parse the text content as JSON and populate `structuredContent`.
 */
export class XcodeMcpBridgeFixTransport
  extends EventEmitter
  implements Transport
{
  constructor(private readonly transport: Transport) {
    super();

    // Forward messages from the underlying transport
    this.transport.onmessage = (message) => {
      this.handleMessage(message);
    };

    this.transport.onclose = () => {
      this.onclose?.();
    };

    this.transport.onerror = (error) => {
      this.onerror?.(error);
    };
  }

  // Transport interface implementation
  onclose?: () => void;
  onerror?: (error: Error) => void;
  onmessage?: (message: JSONRPCMessage) => void;

  async start(): Promise<void> {
    await this.transport.start();
  }

  async close(): Promise<void> {
    await this.transport.close();
  }

  async send(message: JSONRPCMessage): Promise<void> {
    await this.transport.send(message);
  }

  private handleMessage(message: JSONRPCMessage) {
    if (this.isJsonResponse(message)) {
      this.fixStructuredContent(message);
    }
    this.onmessage?.(message);
  }

  private isJsonResponse(message: JSONRPCMessage): message is JSONRPCResponse {
    return 'result' in message || 'error' in message;
  }

  private fixStructuredContent(response: JSONRPCResponse) {
    if (!('result' in response)) return;

    const result = response.result;
    if (!isToolResultLike(result)) {
      return;
    }

    const structuredContent = getStructuredContentFromTextResult(result);
    if (structuredContent !== undefined) {
      result.structuredContent = structuredContent;
    }
  }
}
