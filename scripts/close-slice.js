/**
 * @license
 * Copyright 2026 Google LLC
 * SPDX-License-Identifier: Apache-2.0
 */

import process from 'node:process';
import { runCloseoutAssist } from './closeout-assist.js';

const forwardedArgs = process.argv.slice(2);

runCloseoutAssist([
  'node',
  'scripts/closeout-assist.js',
  '--refresh-docs',
  ...forwardedArgs,
]).catch((error) => {
  process.stderr.write(
    `${error instanceof Error ? error.message : String(error)}\n`,
  );
  process.exitCode = 1;
});
