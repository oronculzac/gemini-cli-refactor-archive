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

if (envFlag('SKIP_SMOKE_CORE')) {
  skip('SMOKE_CORE explicitly skipped');
}

if (envFlag('RUN_ROOT_BUILD', true)) {
  runWithExpectation('root-build', 'npm run build');
}

const command = envValue(
  'SMOKE_CORE_COMMAND',
  'node packages/cli/dist/index.js --help',
);
const expected = envValue('SMOKE_CORE_EXPECT_CONTAINS', '');

if (!command) {
  skip('SMOKE_CORE_COMMAND not configured');
}

runWithExpectation('smoke-core', command, expected);
pass('core smoke passed');
