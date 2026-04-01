/**
 * @license
 * Copyright 2026 Google LLC
 * SPDX-License-Identifier: Apache-2.0
 *
 * @license
 */

import { createRequire } from 'node:module';

const require = createRequire(import.meta.url);
const targets = process.argv.slice(2).length
  ? process.argv.slice(2)
  : (process.env.CHECK_CIRCULAR_TARGETS || 'packages')
      .split(',')
      .map((value) => value.trim())
      .filter(Boolean);

const requireMadge = process.env.REQUIRE_MADGE === '1';

let madge;
try {
  madge = require('madge');
} catch {
  if (requireMadge) {
    console.error('madge is required but is not installed.');
    process.exit(1);
  }
  console.log('SKIP: madge is not installed; circular import check skipped.');
  process.exit(0);
}

if (!targets.length) {
  console.log('SKIP: no targets provided for circular import checking.');
  process.exit(0);
}

const circular = [];
for (const target of targets) {
  try {
    const result = await madge(target, {
      fileExtensions: ['ts', 'tsx', 'js', 'jsx', 'mjs', 'cjs'],
      tsConfig: process.env.TS_CONFIG || undefined,
    });
    const found = result.circular();
    if (found.length) {
      circular.push({ target, found });
    }
  } catch (error) {
    console.error(`Failed to analyze ${target}:`, error?.message || error);
    process.exit(1);
  }
}

if (!circular.length) {
  console.log('PASS: no circular imports found.');
  process.exit(0);
}

console.error('FAIL: circular imports detected.');
for (const entry of circular) {
  console.error(`Target: ${entry.target}`);
  for (const cycle of entry.found) {
    console.error(`  - ${cycle.join(' -> ')}`);
  }
}
process.exit(1);
