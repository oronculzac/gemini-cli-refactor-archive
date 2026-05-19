/**
 * @license
 * Copyright 2026 Google LLC
 * SPDX-License-Identifier: Apache-2.0
 */

import type { CommandContext } from './types.js';

type ToolRegistry = NonNullable<
  CommandContext['services']['agentContext']
>['toolRegistry'];

/** Returns the command-only tool registry view for slash commands. */
export function getCommandToolRegistry(
  context: CommandContext,
): ToolRegistry | null {
  return context.services.agentContext?.toolRegistry || null;
}
