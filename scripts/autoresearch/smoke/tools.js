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

if (envFlag('SKIP_SMOKE_TOOLS')) {
  skip('SMOKE_TOOLS explicitly skipped');
}

let ranAny = false;

const fileCommand = envValue(
  'SMOKE_FILE_COMMAND',
  'npm --workspace @google/gemini-cli-core exec -- vitest run src/tools/read-file.test.ts --coverage.enabled=false',
);
const shellCommand = envValue(
  'SMOKE_SHELL_COMMAND',
  'npm --workspace @google/gemini-cli-core exec -- vitest run src/services/shellExecutionService.test.ts --coverage.enabled=false',
);
const combinedCommand = envValue('SMOKE_TOOLS_COMMAND', '');

if (fileCommand) {
  ranAny = true;
  runWithExpectation(
    'smoke-file-tool',
    fileCommand,
    envValue('SMOKE_FILE_EXPECT_CONTAINS', ''),
  );
}

if (shellCommand) {
  ranAny = true;
  runWithExpectation(
    'smoke-shell-tool',
    shellCommand,
    envValue('SMOKE_SHELL_EXPECT_CONTAINS', ''),
  );
}

if (combinedCommand) {
  ranAny = true;
  runWithExpectation(
    'smoke-tools',
    combinedCommand,
    envValue('SMOKE_TOOLS_EXPECT_CONTAINS', ''),
  );
}

if (!ranAny) {
  skip('No tool smoke command configured');
}

pass('tools smoke passed');
