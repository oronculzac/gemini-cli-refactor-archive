/**
 * @license
 * Copyright 2025 Google LLC
 * SPDX-License-Identifier: Apache-2.0
 */

import type { DiscoveredMCPPrompt } from '../tools/mcp-prompt-types.js';
import { debugLogger } from '../utils/debugLogger.js';

function getPromptRegistration(
  prompts: Map<string, DiscoveredMCPPrompt>,
  prompt: DiscoveredMCPPrompt,
): { name: string; prompt: DiscoveredMCPPrompt; renamed: boolean } {
  if (!prompts.has(prompt.name)) {
    return { name: prompt.name, prompt, renamed: false };
  }

  const name = `${prompt.serverName}_${prompt.name}`;
  return {
    name,
    prompt: { ...prompt, name },
    renamed: true,
  };
}

export class PromptRegistry {
  private prompts: Map<string, DiscoveredMCPPrompt> = new Map();

  /**
   * Registers a prompt definition.
   * @param prompt - The prompt object containing schema and execution logic.
   */
  registerPrompt(prompt: DiscoveredMCPPrompt): void {
    const registration = getPromptRegistration(this.prompts, prompt);
    if (registration.renamed) {
      debugLogger.warn(
        `Prompt with name "${prompt.name}" is already registered. Renaming to "${registration.name}".`,
      );
    }

    this.prompts.set(registration.name, registration.prompt);
  }

  /**
   * Returns an array of all registered and discovered prompt instances.
   */
  getAllPrompts(): DiscoveredMCPPrompt[] {
    return Array.from(this.prompts.values()).sort((a, b) =>
      a.name.localeCompare(b.name),
    );
  }

  /**
   * Get the definition of a specific prompt.
   */
  getPrompt(name: string): DiscoveredMCPPrompt | undefined {
    return this.prompts.get(name);
  }

  /**
   * Returns an array of prompts registered from a specific MCP server.
   */
  getPromptsByServer(serverName: string): DiscoveredMCPPrompt[] {
    const serverPrompts: DiscoveredMCPPrompt[] = [];
    for (const prompt of this.prompts.values()) {
      if (prompt.serverName === serverName) {
        serverPrompts.push(prompt);
      }
    }
    return serverPrompts.sort((a, b) => a.name.localeCompare(b.name));
  }

  /**
   * Clears all the prompts from the registry.
   */
  clear(): void {
    this.prompts.clear();
  }

  /**
   * Removes all prompts from a specific server.
   */
  removePromptsByServer(serverName: string): void {
    for (const [name, prompt] of this.prompts.entries()) {
      if (prompt.serverName === serverName) {
        this.prompts.delete(name);
      }
    }
  }
}
