/**
 * @license
 * Copyright 2026 Google LLC
 * SPDX-License-Identifier: Apache-2.0
 */

import process from 'node:process';
import { runNodeScript } from './lib/workflow.js';
const forwardedArgs = process.argv.slice(2);

runNodeScript('closeout-assist.js', ['--refresh-docs', ...forwardedArgs], {
  encoding: 'utf8',
  stdio: 'inherit',
});
