/**
 * @license
 * Copyright 2026 Google LLC
 * SPDX-License-Identifier: Apache-2.0
 *
 * @license
 */

import { spawnSync } from 'node:child_process';

function timestamp() {
  return new Date().toISOString();
}

export function log(message) {
  console.log(`[${timestamp()}] ${message}`);
}

export function pass(message) {
  log(`PASS: ${message}`);
  process.exit(0);
}

export function fail(message) {
  console.error(`[${timestamp()}] FAIL: ${message}`);
  process.exit(1);
}

export function skip(message) {
  log(`SKIP: ${message}`);
  process.exit(0);
}

export function runWithExpectation(label, command, expectContains = '') {
  log(`Running [${label}]: ${command}`);
  const result = spawnSync(command, {
    shell: true,
    encoding: 'utf8',
    stdio: 'pipe',
  });

  if (result.stdout) {
    process.stdout.write(result.stdout);
  }
  if (result.stderr) {
    process.stderr.write(result.stderr);
  }

  if (result.status !== 0) {
    fail(
      `${label} command failed with exit code ${result.status ?? 'unknown'}`,
    );
  }

  if (expectContains && !(result.stdout || '').includes(expectContains)) {
    fail(`${label} output did not contain expected text: ${expectContains}`);
  }
}

export function envFlag(name, defaultValue = false) {
  const value = process.env[name];
  if (value === undefined) {
    return defaultValue;
  }
  return ['1', 'true', 'yes', 'on'].includes(value.toLowerCase());
}

export function envValue(name, fallback = '') {
  return process.env[name] || fallback;
}
