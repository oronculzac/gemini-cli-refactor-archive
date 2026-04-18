/**
 * @license
 * Copyright 2025 Google LLC
 * SPDX-License-Identifier: Apache-2.0
 */

/**
 * Sanitize hook name to remove potentially sensitive information.
 * Extracts the base command name without arguments or full paths.
 *
 * This function protects PII by removing:
 * - Full file paths that may contain usernames
 * - Command arguments that may contain credentials, API keys, tokens
 * - Environment variables with sensitive values
 *
 * Examples:
 * - "/path/to/.gemini/hooks/check-secrets.sh --api-key=abc123" -> "check-secrets.sh"
 * - "python /home/user/script.py --token=xyz" -> "python"
 * - "node index.js" -> "node"
 * - "C:\\Windows\\System32\\cmd.exe /c secret.bat" -> "cmd.exe"
 * - "" or "   " -> "unknown-command"
 *
 * @param hookName Full command string.
 * @returns Sanitized command name.
 */
const UNKNOWN_COMMAND = 'unknown-command';
const COMMAND_PARTS_PATTERN = /\s+/;
const PATH_SEPARATOR_PATTERN = /[/\\]/;

function getCommandToken(hookName: string): string | undefined {
  const trimmedHookName = hookName.trim();
  if (!trimmedHookName) {
    return undefined;
  }

  return trimmedHookName.split(COMMAND_PARTS_PATTERN)[0];
}

function getCommandBasename(command: string): string | undefined {
  if (!command.includes('/') && !command.includes('\\')) {
    return command;
  }

  const pathParts = command.split(PATH_SEPARATOR_PATTERN);
  return pathParts[pathParts.length - 1];
}

export function sanitizeHookName(hookName: string): string {
  const command = getCommandToken(hookName);
  if (!command) {
    return UNKNOWN_COMMAND;
  }

  return getCommandBasename(command) || UNKNOWN_COMMAND;
}
