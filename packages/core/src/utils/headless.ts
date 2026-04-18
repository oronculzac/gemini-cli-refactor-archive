/**
 * @license
 * Copyright 2025 Google LLC
 * SPDX-License-Identifier: Apache-2.0
 */

import process from 'node:process';

const PROMPT_FLAG_ARGS = new Set(['-p', '--prompt']);

/**
 * Options for headless mode detection.
 */
export interface HeadlessModeOptions {
  /** Explicit prompt string or flag. */
  prompt?: string | boolean;
  /** Initial query positional argument. */
  query?: string | boolean;
}

/**
 * Detects if the CLI is running in a "headless" (non-interactive) mode.
 *
 * Headless mode is triggered by:
 * 1. process.env.CI being set to 'true'.
 * 2. process.stdout not being a TTY.
 * 3. Presence of an explicit prompt flag.
 *
 * @param options - Optional flags and arguments from the CLI.
 * @returns true if the environment is considered headless.
 */
export function isHeadlessMode(options?: HeadlessModeOptions): boolean {
  if (isCiHeadlessMode()) {
    return true;
  }

  if (isNonTtyMode() || hasPromptInput(options)) {
    return true;
  }

  // Fallback: check process.argv for flags that imply headless mode.
  return hasPromptFlagArg();
}

function isCiHeadlessMode(): boolean {
  if (process.env['GEMINI_CLI_INTEGRATION_TEST'] === 'true') {
    return false;
  }

  return (
    process.env['CI'] === 'true' || process.env['GITHUB_ACTIONS'] === 'true'
  );
}

function isNonTtyMode(): boolean {
  return (
    (!!process.stdin && !process.stdin.isTTY) ||
    (!!process.stdout && !process.stdout.isTTY)
  );
}

function hasPromptInput(options?: HeadlessModeOptions): boolean {
  return !!options?.prompt || !!options?.query;
}

function hasPromptFlagArg(): boolean {
  return process.argv.some((arg) => PROMPT_FLAG_ARGS.has(arg));
}
