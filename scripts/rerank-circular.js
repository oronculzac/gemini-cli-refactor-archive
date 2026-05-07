/**
 * @license
 * Copyright 2026 Google LLC
 * SPDX-License-Identifier: Apache-2.0
 */

import { createRequire } from 'node:module';
import process from 'node:process';

const require = createRequire(import.meta.url);
const madge = require('madge');

const DEFAULT_TARGET = 'packages/core/src';
const DEFAULT_TOP = 25;

function normalizeCyclePath(filePath) {
  return filePath.replace(/^packages\/core\/src\//, '');
}

function increment(map, key) {
  map.set(key, (map.get(key) ?? 0) + 1);
}

function sortedEntries(map, limit) {
  return [...map.entries()]
    .sort((left, right) => right[1] - left[1])
    .slice(0, limit);
}

export function rankCycles(cycles, { top = DEFAULT_TOP } = {}) {
  const fileCounts = new Map();
  const edgeCounts = new Map();

  for (const cycle of cycles) {
    const normalizedCycle = cycle.map(normalizeCyclePath);
    for (const filePath of new Set(normalizedCycle)) {
      increment(fileCounts, filePath);
    }
    for (let index = 0; index < normalizedCycle.length; index += 1) {
      const from = normalizedCycle[index];
      const to = normalizedCycle[(index + 1) % normalizedCycle.length];
      increment(edgeCounts, `${from} -> ${to}`);
    }
  }

  return {
    cycleCount: cycles.length,
    topFiles: sortedEntries(fileCounts, top),
    topEdges: sortedEntries(edgeCounts, top),
  };
}

export function matchCycles(cycles, targetParts) {
  const normalizedTargetParts = targetParts.map(normalizeCyclePath);
  return cycles
    .map((cycle) => cycle.map(normalizeCyclePath))
    .filter((cycle) =>
      normalizedTargetParts.every((part) => cycle.includes(part)),
    );
}

function getArgValue(argv, name) {
  const index = argv.indexOf(name);
  if (index >= 0) {
    return argv[index + 1];
  }

  const assigned = argv.find((arg) => arg.startsWith(`${name}=`));
  return assigned ? assigned.slice(name.length + 1) : undefined;
}

function getArgValues(argv, name) {
  const values = [];
  for (let index = 0; index < argv.length; index += 1) {
    const arg = argv[index];
    if (arg === name && argv[index + 1]) {
      values.push(argv[index + 1]);
      index += 1;
    } else if (arg.startsWith(`${name}=`)) {
      values.push(arg.slice(name.length + 1));
    }
  }
  return values;
}

function parseTargetParts(value) {
  return value
    .split('+')
    .map((part) => part.trim())
    .map(normalizeCyclePath)
    .filter(Boolean);
}

async function main(argv = process.argv.slice(2)) {
  const target = getArgValue(argv, '--source') ?? DEFAULT_TARGET;
  const top = Number.parseInt(
    getArgValue(argv, '--top') ?? String(DEFAULT_TOP),
    10,
  );
  const targetSpecs = getArgValues(argv, '--target');
  const result = await madge(target, {
    fileExtensions: ['ts'],
    tsConfig: 'packages/core/tsconfig.json',
  });
  const cycles = result.circular();
  const ranked = rankCycles(cycles, {
    top: Number.isFinite(top) && top > 0 ? top : DEFAULT_TOP,
  });

  const targetMatches = targetSpecs.map((spec) => {
    const parts = parseTargetParts(spec);
    const matches = matchCycles(cycles, parts);
    return {
      target: parts.join(' + '),
      matchingCount: matches.length,
      matchingCycles: matches.slice(0, 5),
    };
  });

  process.stdout.write(
    `${JSON.stringify(
      {
        source: 'live-madge',
        scannedPath: target,
        ...ranked,
        ...(targetMatches.length > 0 ? { targetMatches } : {}),
      },
      null,
      2,
    )}\n`,
  );
}

if (import.meta.url === `file://${process.argv[1]}`) {
  main().catch((error) => {
    process.stderr.write(
      `${error instanceof Error ? error.message : String(error)}\n`,
    );
    process.exitCode = 1;
  });
}
