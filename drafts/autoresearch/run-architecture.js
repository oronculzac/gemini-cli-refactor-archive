#!/usr/bin/env node
/**
 * @license
 * Copyright 2026 Google LLC
 * SPDX-License-Identifier: Apache-2.0
 */
/* global console, process */

/**
 * Draft combined architecture runner.
 *
 * Runs deep-imports -> layer boundaries -> circulars -> architecture score.
 * Continues through failures so reports are still produced, then exits non-zero
 * if any blocking step failed.
 */

import { spawnSync } from 'node:child_process';
import path from 'node:path';
import { normalizePath, repoRoot } from './lib/shared.js';

const artifactsDir = path.join(repoRoot, '.artifacts', 'autoresearch');
const updateAllBaselines =
  process.env.ARCHITECTURE_RUN_UPDATE_BASELINES === '1';
const stopOnFailure = process.env.ARCHITECTURE_RUN_STOP_ON_FAIL === '1';

const defaultEnv = {
  DEEP_IMPORT_REPORT_FILE:
    process.env.DEEP_IMPORT_REPORT_FILE ||
    path.join(artifactsDir, 'deep-imports.json'),
  LAYER_BOUNDARIES_REPORT_FILE:
    process.env.LAYER_BOUNDARIES_REPORT_FILE ||
    path.join(artifactsDir, 'layer-boundaries.json'),
  CIRCULAR_REPORT_FILE:
    process.env.CIRCULAR_REPORT_FILE ||
    path.join(artifactsDir, 'circular.json'),
  ARCHITECTURE_REPORT_FILE:
    process.env.ARCHITECTURE_REPORT_FILE ||
    path.join(artifactsDir, 'architecture-score.json'),
};

if (updateAllBaselines) {
  defaultEnv.UPDATE_DEEP_IMPORT_BASELINE =
    process.env.UPDATE_DEEP_IMPORT_BASELINE || '1';
  defaultEnv.UPDATE_LAYER_BOUNDARIES_BASELINE =
    process.env.UPDATE_LAYER_BOUNDARIES_BASELINE || '1';
  defaultEnv.UPDATE_ARCHITECTURE_SCORE_BASELINE =
    process.env.UPDATE_ARCHITECTURE_SCORE_BASELINE || '1';
  defaultEnv.UPDATE_CIRCULAR_BASELINE =
    process.env.UPDATE_CIRCULAR_BASELINE || '1';
  defaultEnv.CIRCULAR_BASELINE_FILE =
    process.env.CIRCULAR_BASELINE_FILE ||
    path.join(artifactsDir, 'circular-baseline.txt');
}

const steps = [
  {
    name: 'deep-imports',
    file: path.join(
      repoRoot,
      'drafts',
      'autoresearch',
      'check-deep-imports.js',
    ),
    blocking: true,
  },
  {
    name: 'layers',
    file: path.join(
      repoRoot,
      'drafts',
      'autoresearch',
      'check-layer-boundaries.js',
    ),
    blocking: false,
  },
  {
    name: 'circular',
    file: path.join(
      repoRoot,
      'drafts',
      'autoresearch',
      'check-circular-imports.js',
    ),
    blocking: true,
  },
  {
    name: 'score-architecture',
    file: path.join(
      repoRoot,
      'drafts',
      'autoresearch',
      'score-architecture.js',
    ),
    blocking: false,
  },
];

function runStep(step) {
  console.log(`\n== Running ${step.name} ==`);
  const result = spawnSync(process.execPath, [step.file], {
    cwd: repoRoot,
    stdio: 'inherit',
    env: {
      ...process.env,
      ...defaultEnv,
    },
  });

  return {
    name: step.name,
    file: normalizePath(path.relative(repoRoot, step.file)),
    blocking: step.blocking,
    status: result.status ?? 1,
    signal: result.signal || '',
  };
}

const results = [];
for (const step of steps) {
  const result = runStep(step);
  results.push(result);

  if (stopOnFailure && result.status !== 0) {
    break;
  }
}

console.log('\n# Draft Architecture Runner Summary');
for (const result of results) {
  const statusLabel = result.status === 0 ? 'PASS' : 'FAIL';
  const blockingLabel = result.blocking ? 'blocking' : 'informational';
  console.log(
    `- ${statusLabel} [${blockingLabel}] ${result.name} (${result.file}) exit=${result.status}${result.signal ? ` signal=${result.signal}` : ''}`,
  );
}

const failedBlocking = results.filter(
  (result) => result.blocking && result.status !== 0,
);
if (failedBlocking.length) {
  console.error(
    `\nFAIL: ${failedBlocking.length} blocking architecture step(s) failed. Reports should still be available under ${normalizePath(path.relative(repoRoot, artifactsDir))}.`,
  );
  process.exit(1);
}

console.log(
  `\nPASS: architecture draft runner completed. Reports are available under ${normalizePath(path.relative(repoRoot, artifactsDir))}.`,
);
