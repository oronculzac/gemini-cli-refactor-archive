/**
 * @license
 * Copyright 2026 Google LLC
 * SPDX-License-Identifier: Apache-2.0
 *
 * @license
 */

import {
  envFlag,
  envValue,
  pass,
  runWithExpectation,
  skip,
} from '../lib/common.js';

const mode = (process.argv[2] || '').toLowerCase();
const normalizedMode = {
  oauth: 'OAUTH',
  apikey: 'APIKEY',
  vertex: 'VERTEX',
}[mode];

if (!normalizedMode) {
  console.error(
    'Usage: node scripts/autoresearch/smoke/auth.js <oauth|apikey|vertex>',
  );
  process.exit(1);
}

if (envFlag(`SKIP_SMOKE_AUTH_${normalizedMode}`)) {
  skip(`SMOKE_AUTH_${normalizedMode} explicitly skipped`);
}

const defaultCommands = {
  OAUTH:
    'npm --workspace @google/gemini-cli exec -- vitest run src/core/auth.test.ts src/ui/commands/authCommand.test.ts --coverage.enabled=false',
  APIKEY:
    'npm --workspace @google/gemini-cli exec -- vitest run src/validateNonInterActiveAuth.test.ts --coverage.enabled=false',
  VERTEX:
    'npm --workspace @google/gemini-cli exec -- vitest run src/validateNonInterActiveAuth.test.ts --coverage.enabled=false',
};

const command = envValue(
  `SMOKE_AUTH_${normalizedMode}_COMMAND`,
  defaultCommands[normalizedMode],
);
const expected = envValue(`SMOKE_AUTH_${normalizedMode}_EXPECT_CONTAINS`, '');

if (!command) {
  skip(`SMOKE_AUTH_${normalizedMode}_COMMAND not configured`);
}

runWithExpectation(`smoke-auth-${mode}`, command, expected);
pass(`auth smoke passed for ${mode}`);
