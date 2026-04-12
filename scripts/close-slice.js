/**
 * @license
 * Copyright 2026 Google LLC
 * SPDX-License-Identifier: Apache-2.0
 */

import { execFileSync } from 'node:child_process';
import path from 'node:path';
import process from 'node:process';

const repoRoot = process.cwd();
const nodeBinary = process.execPath;
const forwardedArgs = process.argv.slice(2);

function runScript(scriptName) {
  execFileSync(
    nodeBinary,
    [path.join('scripts', scriptName), ...forwardedArgs],
    {
      cwd: repoRoot,
      stdio: 'inherit',
    },
  );
}

runScript('update-current-slice.js');
process.stdout.write('\n');
runScript('closeout-assist.js');
