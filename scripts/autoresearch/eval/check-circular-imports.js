/**
 * @license
 * Copyright 2026 Google LLC
 * SPDX-License-Identifier: Apache-2.0
 */

import { createRequire } from 'node:module';
import fs from 'node:fs';
import path from 'node:path';

const require = createRequire(import.meta.url);

const DEFAULT_TARGETS = 'packages/core/src';
const DEFAULT_BASELINE_FILE = path.resolve(
  process.cwd(),
  'scripts/autoresearch/eval/circular-baseline-core-src.txt',
);
const DEFAULT_EXCLUDES = [
  /[/\\]dist[/\\]/,
  /\.d\.ts$/,
  /[/\\]node_modules[/\\]/,
];

const targets = process.argv.slice(2).length
  ? process.argv.slice(2)
  : (process.env.CHECK_CIRCULAR_TARGETS || DEFAULT_TARGETS)
      .split(',')
      .map((value) => value.trim())
      .filter(Boolean);

const requireMadge = process.env.REQUIRE_MADGE === '1';
const updateBaseline = process.env.UPDATE_CIRCULAR_BASELINE === '1';
const baselineFile =
  process.env.CIRCULAR_BASELINE_FILE?.trim() || DEFAULT_BASELINE_FILE;

function parseExcludeRegExp() {
  const raw = process.env.CHECK_CIRCULAR_EXCLUDE?.trim();
  if (!raw) {
    return DEFAULT_EXCLUDES;
  }
  return raw
    .split(',')
    .map((token) => token.trim())
    .filter(Boolean)
    .map((token) => new RegExp(token));
}

function normalizePath(value) {
  return value.replaceAll('\\', '/').replace(/^\.\//, '');
}

function canonicalizeCycle(cycle) {
  if (!cycle.length) {
    return '';
  }
  const normalized = cycle.map(normalizePath);
  const rotations = [];
  for (let index = 0; index < normalized.length; index += 1) {
    rotations.push([...normalized.slice(index), ...normalized.slice(0, index)]);
  }
  const reversed = [...normalized].reverse();
  for (let index = 0; index < reversed.length; index += 1) {
    rotations.push([...reversed.slice(index), ...reversed.slice(0, index)]);
  }
  rotations.sort((left, right) =>
    left.join(' -> ').localeCompare(right.join(' -> ')),
  );
  return rotations[0].join(' -> ');
}

function loadBaseline(filePath) {
  if (!fs.existsSync(filePath)) {
    return new Set();
  }
  return new Set(
    fs
      .readFileSync(filePath, 'utf8')
      .split(/\r?\n/)
      .map((line) => line.trim())
      .filter((line) => line && !line.startsWith('#')),
  );
}

function writeBaseline(filePath, cycles) {
  const dir = path.dirname(filePath);
  fs.mkdirSync(dir, { recursive: true });
  const body = [
    '# Circular dependency baseline for scripts/autoresearch/eval/check-circular-imports.js',
    '# One canonicalized cycle per line (A -> B -> C).',
    ...cycles,
    '',
  ].join('\n');
  fs.writeFileSync(filePath, body, 'utf8');
}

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

const circular = new Set();
const excludeRegExp = parseExcludeRegExp();

for (const target of targets) {
  try {
    const result = await madge(target, {
      fileExtensions: ['ts', 'tsx', 'js', 'jsx', 'mjs', 'cjs'],
      tsConfig: process.env.TS_CONFIG || undefined,
      excludeRegExp,
    });
    const found = result.circular();
    if (found.length) {
      for (const cycle of found) {
        const key = canonicalizeCycle(cycle);
        if (key) {
          circular.add(key);
        }
      }
    }
  } catch (error) {
    console.error(`Failed to analyze ${target}:`, error?.message || error);
    process.exit(1);
  }
}

const sortedDetected = [...circular].sort((left, right) =>
  left.localeCompare(right),
);

if (updateBaseline) {
  writeBaseline(baselineFile, sortedDetected);
  console.log(
    `PASS: updated circular baseline at ${baselineFile} with ${sortedDetected.length} cycle(s).`,
  );
  process.exit(0);
}

if (!sortedDetected.length) {
  console.log('PASS: no circular imports found.');
  process.exit(0);
}

const baseline = loadBaseline(baselineFile);
if (!baseline.size) {
  console.error(
    `FAIL: circular imports detected and no baseline present at ${baselineFile}.`,
  );
  console.error(
    'Run with UPDATE_CIRCULAR_BASELINE=1 to initialize the baseline.',
  );
  for (const cycle of sortedDetected) {
    console.error(`  - ${cycle}`);
  }
  process.exit(1);
}

const newCycles = sortedDetected.filter((cycle) => !baseline.has(cycle));
if (!newCycles.length) {
  const resolvedCycles = [...baseline].filter((cycle) => !circular.has(cycle));
  console.log(
    `PASS: no new circular imports (detected=${sortedDetected.length}, baseline=${baseline.size}, resolved=${resolvedCycles.length}).`,
  );
  process.exit(0);
}

console.error(
  `FAIL: ${newCycles.length} new circular import cycle(s) detected beyond baseline ${baselineFile}.`,
);
for (const cycle of newCycles) {
  console.error(`  - ${cycle}`);
}
process.exit(1);
