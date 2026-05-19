/**
 * @license
 * Copyright 2026 Google LLC
 * SPDX-License-Identifier: Apache-2.0
 */

import type { CommandContext } from './types.js';

type CommandConfig = NonNullable<
  CommandContext['services']['agentContext']
>['config'];

/** Returns the command-scoped config view for slash commands. */
export function getCommandConfig(
  context: CommandContext,
): CommandConfig | null {
  return context.services.agentContext?.config || null;
}
