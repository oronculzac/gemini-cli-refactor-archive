#!/usr/bin/env node
/**
 * @license
 * Copyright 2026 Google LLC
 * SPDX-License-Identifier: Apache-2.0
 */
/* global console, process */

/**
 * Draft circular import checker with JSON report output.
 * Intended eventual target: scripts/autoresearch/eval/check-circular-imports.js
 *
 * This lives outside scripts/autoresearch/** on purpose because that surface is
 * treated as read-only in the current repo workflow.
 */

import { createRequire } from 'node:module';
import fs from 'node:fs';
import path from 'node:path';
import { normalizePath, repoRoot, writeJson } from './lib/shared.js';

const require = createRequire(import.meta.url);

const DEFAULT_TARGETS = 'packages/core/src';
const DEFAULT_BASELINE_FILE = path.resolve(
  repoRoot,
  'scripts/autoresearch/eval/circular-baseline-core-src.txt',
);
const DEFAULT_REPORT_FILE = path.resolve(
  repoRoot,
  '.artifacts/autoresearch/circular.json',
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
const reportFile =
  process.env.CIRCULAR_REPORT_FILE?.trim() || DEFAULT_REPORT_FILE;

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
  const body = [
    '# Circular dependency baseline for drafts/autoresearch/check-circular-imports.js',
    '# One canonicalized cycle per line (A -> B -> C).',
    ...cycles,
    '',
  ].join('\n');
  fs.mkdirSync(path.dirname(filePath), { recursive: true });
  fs.writeFileSync(filePath, body, 'utf8');
}

function reportAndExit(report, exitCode) {
  writeJson(reportFile, report);
  if (report.summary.skipped) {
    console.log(`SKIP: ${report.summary.message}`);
  } else if (exitCode === 0) {
    console.log(
      `PASS: no new circular imports (detected=${report.summary.detected}, baseline=${report.summary.baseline}, resolved=${report.summary.resolvedCycles}).`,
    );
  } else {
    console.error(report.summary.message);
  }
  console.log(`Report: ${reportFile}`);
  process.exit(exitCode);
}

function isReadonlyRepoPath(filePath) {
  const relative = normalizePath(path.relative(repoRoot, filePath));
  return relative.startsWith('scripts/autoresearch/');
}

let madge;
try {
  madge = require('madge');
} catch {
  if (requireMadge) {
    reportAndExit(
      {
        schemaVersion: 1,
        tool: 'check-circular-imports',
        generatedAt: new Date().toISOString(),
        summary: {
          detected: 0,
          baseline: 0,
          newCycles: 0,
          resolvedCycles: 0,
          skipped: false,
          message: 'FAIL: madge is required but is not installed.',
        },
        targets,
        baselineFile: normalizePath(path.relative(repoRoot, baselineFile)),
        newCycles: [],
        resolvedCycles: [],
      },
      1,
    );
  }

  reportAndExit(
    {
      schemaVersion: 1,
      tool: 'check-circular-imports',
      generatedAt: new Date().toISOString(),
      summary: {
        detected: 0,
        baseline: 0,
        newCycles: 0,
        resolvedCycles: 0,
        skipped: true,
        message: 'madge is not installed; circular import check skipped.',
      },
      targets,
      baselineFile: normalizePath(path.relative(repoRoot, baselineFile)),
      newCycles: [],
      resolvedCycles: [],
    },
    0,
  );
}

if (!targets.length) {
  reportAndExit(
    {
      schemaVersion: 1,
      tool: 'check-circular-imports',
      generatedAt: new Date().toISOString(),
      summary: {
        detected: 0,
        baseline: 0,
        newCycles: 0,
        resolvedCycles: 0,
        skipped: true,
        message: 'No targets provided for circular import checking.',
      },
      targets,
      baselineFile: normalizePath(path.relative(repoRoot, baselineFile)),
      newCycles: [],
      resolvedCycles: [],
    },
    0,
  );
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
    for (const cycle of found) {
      const key = canonicalizeCycle(cycle);
      if (key) {
        circular.add(key);
      }
    }
  } catch (error) {
    reportAndExit(
      {
        schemaVersion: 1,
        tool: 'check-circular-imports',
        generatedAt: new Date().toISOString(),
        summary: {
          detected: 0,
          baseline: 0,
          newCycles: 0,
          resolvedCycles: 0,
          skipped: false,
          message: `FAIL: failed to analyze ${target}: ${error?.message || error}`,
        },
        targets,
        baselineFile: normalizePath(path.relative(repoRoot, baselineFile)),
        newCycles: [],
        resolvedCycles: [],
      },
      1,
    );
  }
}

const sortedDetected = [...circular].sort((left, right) =>
  left.localeCompare(right),
);

if (updateBaseline) {
  if (isReadonlyRepoPath(baselineFile)) {
    reportAndExit(
      {
        schemaVersion: 1,
        tool: 'check-circular-imports',
        generatedAt: new Date().toISOString(),
        summary: {
          detected: sortedDetected.length,
          baseline: 0,
          newCycles: 0,
          resolvedCycles: 0,
          skipped: false,
          message:
            'FAIL: refusing to write circular baseline into scripts/autoresearch/** from draft mode. Set CIRCULAR_BASELINE_FILE to a writable path such as .artifacts/autoresearch/circular-baseline.txt.',
        },
        targets,
        baselineFile: normalizePath(path.relative(repoRoot, baselineFile)),
        newCycles: [],
        resolvedCycles: [],
      },
      1,
    );
  }

  writeBaseline(baselineFile, sortedDetected);
  reportAndExit(
    {
      schemaVersion: 1,
      tool: 'check-circular-imports',
      generatedAt: new Date().toISOString(),
      summary: {
        detected: sortedDetected.length,
        baseline: sortedDetected.length,
        newCycles: 0,
        resolvedCycles: 0,
        skipped: false,
        message: `PASS: updated circular baseline at ${normalizePath(path.relative(repoRoot, baselineFile))} with ${sortedDetected.length} cycle(s).`,
      },
      targets,
      baselineFile: normalizePath(path.relative(repoRoot, baselineFile)),
      detectedCycles: sortedDetected,
      newCycles: [],
      resolvedCycles: [],
    },
    0,
  );
}

if (!sortedDetected.length) {
  reportAndExit(
    {
      schemaVersion: 1,
      tool: 'check-circular-imports',
      generatedAt: new Date().toISOString(),
      summary: {
        detected: 0,
        baseline: 0,
        newCycles: 0,
        resolvedCycles: 0,
        skipped: false,
        message: 'PASS: no circular imports found.',
      },
      targets,
      baselineFile: normalizePath(path.relative(repoRoot, baselineFile)),
      detectedCycles: [],
      newCycles: [],
      resolvedCycles: [],
    },
    0,
  );
}

const baseline = loadBaseline(baselineFile);
if (!baseline.size) {
  reportAndExit(
    {
      schemaVersion: 1,
      tool: 'check-circular-imports',
      generatedAt: new Date().toISOString(),
      summary: {
        detected: sortedDetected.length,
        baseline: 0,
        newCycles: sortedDetected.length,
        resolvedCycles: 0,
        skipped: false,
        message: `FAIL: circular imports detected and no baseline present at ${normalizePath(path.relative(repoRoot, baselineFile))}.`,
      },
      targets,
      baselineFile: normalizePath(path.relative(repoRoot, baselineFile)),
      detectedCycles: sortedDetected,
      newCycles: sortedDetected,
      resolvedCycles: [],
    },
    1,
  );
}

const newCycles = sortedDetected.filter((cycle) => !baseline.has(cycle));
const resolvedCycles = [...baseline]
  .filter((cycle) => !circular.has(cycle))
  .sort((left, right) => left.localeCompare(right));

if (!newCycles.length) {
  reportAndExit(
    {
      schemaVersion: 1,
      tool: 'check-circular-imports',
      generatedAt: new Date().toISOString(),
      summary: {
        detected: sortedDetected.length,
        baseline: baseline.size,
        newCycles: 0,
        resolvedCycles: resolvedCycles.length,
        skipped: false,
        message: 'PASS: no new circular imports detected beyond baseline.',
      },
      targets,
      baselineFile: normalizePath(path.relative(repoRoot, baselineFile)),
      detectedCycles: sortedDetected,
      newCycles: [],
      resolvedCycles,
    },
    0,
  );
}

reportAndExit(
  {
    schemaVersion: 1,
    tool: 'check-circular-imports',
    generatedAt: new Date().toISOString(),
    summary: {
      detected: sortedDetected.length,
      baseline: baseline.size,
      newCycles: newCycles.length,
      resolvedCycles: resolvedCycles.length,
      skipped: false,
      message: `FAIL: ${newCycles.length} new circular import cycle(s) detected beyond baseline ${normalizePath(path.relative(repoRoot, baselineFile))}.`,
    },
    targets,
    baselineFile: normalizePath(path.relative(repoRoot, baselineFile)),
    detectedCycles: sortedDetected,
    newCycles,
    resolvedCycles,
  },
  1,
);
