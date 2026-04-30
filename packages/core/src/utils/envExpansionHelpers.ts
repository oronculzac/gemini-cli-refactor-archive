/**
 * @license
 * Copyright 2026 Google LLC
 * SPDX-License-Identifier: Apache-2.0
 */

const WINDOWS_ENV_VAR_PATTERN = /%(\w+)%/g;

export function expandWindowsEnvVars(
  str: string,
  env: Record<string, string | undefined>,
): string {
  return str.replace(WINDOWS_ENV_VAR_PATTERN, (_, name) => env[name] ?? '');
}

export function getDefinedEnvVars(
  env: Record<string, string | undefined>,
): Record<string, string> {
  const processEnv: Record<string, string> = {};

  for (const [key, value] of Object.entries(env)) {
    if (value !== undefined) {
      processEnv[key] = value;
    }
  }

  return processEnv;
}
