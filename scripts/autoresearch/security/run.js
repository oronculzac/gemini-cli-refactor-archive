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

const check = (process.argv[2] || '').toLowerCase();
const normalized = {
  policy: 'POLICY',
  trust: 'TRUST',
}[check];

if (!normalized) {
  console.error(
    'Usage: node scripts/autoresearch/security/run.js <policy|trust>',
  );
  process.exit(1);
}

if (envFlag(`SKIP_SECURITY_${normalized}`)) {
  skip(`SECURITY_${normalized} explicitly skipped`);
}

const defaultCommands = {
  POLICY:
    'npm --workspace @google/gemini-cli exec -- vitest run src/config/policy-engine.integration.test.ts src/config/sandboxConfig.test.ts --coverage.enabled=false',
  TRUST:
    'npm --workspace @google/gemini-cli exec -- vitest run src/config/trustedFolders.test.ts src/config/workspace-policy-cli.test.ts --coverage.enabled=false',
};

const command = envValue(
  `SECURITY_${normalized}_COMMAND`,
  defaultCommands[normalized],
);
const expected = envValue(`SECURITY_${normalized}_EXPECT_CONTAINS`, '');

if (!command) {
  skip(`SECURITY_${normalized}_COMMAND not configured`);
}

runWithExpectation(`security-${check}`, command, expected);
pass(`${check} security check passed`);
