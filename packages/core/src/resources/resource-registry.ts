/**
 * @license
 * Copyright 2025 Google LLC
 * SPDX-License-Identifier: Apache-2.0
 */

import type { Resource } from '@modelcontextprotocol/sdk/types.js';

const resourceKey = (serverName: string, uri: string): string =>
  `${serverName}::${uri}`;

function parseResourceIdentifier(
  identifier: string,
): { serverName: string; uri: string } | undefined {
  const colonIndex = identifier.indexOf(':');
  if (colonIndex <= 0) {
    return undefined;
  }

  return {
    serverName: identifier.substring(0, colonIndex),
    uri: identifier.substring(colonIndex + 1),
  };
}

function createStoredResource(
  serverName: string,
  discoveredAt: number,
  resource: Resource,
): MCPResource | undefined {
  if (!resource.uri) {
    return undefined;
  }

  return {
    serverName,
    discoveredAt,
    ...resource,
  };
}

export interface MCPResource extends Resource {
  serverName: string;
  discoveredAt: number;
}
export type DiscoveredMCPResource = MCPResource;

/**
 * Tracks resources discovered from MCP servers so other
 * components can query or include them in conversations.
 */
export class ResourceRegistry {
  private resources: Map<string, MCPResource> = new Map();

  /**
   * Replace the resources for a specific server.
   */
  setResourcesForServer(serverName: string, resources: Resource[]): void {
    this.removeResourcesByServer(serverName);
    const discoveredAt = Date.now();
    for (const resource of resources) {
      const storedResource = createStoredResource(
        serverName,
        discoveredAt,
        resource,
      );
      if (!storedResource) {
        continue;
      }
      this.resources.set(
        resourceKey(serverName, storedResource.uri),
        storedResource,
      );
    }
  }

  getAllResources(): MCPResource[] {
    return Array.from(this.resources.values());
  }

  /**
   * Find a resource by its identifier.
   * Format: serverName:uri (e.g., "myserver:file:///data.txt")
   */
  findResourceByUri(identifier: string): MCPResource | undefined {
    const parsedIdentifier = parseResourceIdentifier(identifier);
    if (!parsedIdentifier) {
      return undefined;
    }
    return this.resources.get(
      resourceKey(parsedIdentifier.serverName, parsedIdentifier.uri),
    );
  }

  removeResourcesByServer(serverName: string): void {
    for (const key of Array.from(this.resources.keys())) {
      if (key.startsWith(`${serverName}::`)) {
        this.resources.delete(key);
      }
    }
  }

  clear(): void {
    this.resources.clear();
  }

  /**
   * Returns an array of resources registered from a specific MCP server.
   */
  getResourcesByServer(serverName: string): MCPResource[] {
    const serverResources: MCPResource[] = [];
    for (const resource of this.resources.values()) {
      if (resource.serverName === serverName) {
        serverResources.push(resource);
      }
    }
    return serverResources.sort((a, b) => a.uri.localeCompare(b.uri));
  }
}
