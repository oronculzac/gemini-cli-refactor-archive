/**
 * @license
 * Copyright 2026 Google LLC
 * SPDX-License-Identifier: Apache-2.0
 */

import type { CommandContext } from './types.js';
import type { AgentLoopCommandClient } from '@google/gemini-cli-core';

/** Returns the command/session compatibility gemini client view for slash commands. */
export function getCommandSessionClient(
  context: CommandContext,
): AgentLoopCommandClient | null {
  return context.services.agentContext?.geminiClient || null;
}
