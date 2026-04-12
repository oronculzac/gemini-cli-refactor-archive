/**
 * @license
 * Copyright 2025 Google LLC
 * SPDX-License-Identifier: Apache-2.0
 */

import { execFileSync, execSync } from 'node:child_process';
import path from 'node:path';
import lintStaged from 'lint-staged';

try {
  // Get repository root
  const root = execSync('git rev-parse --show-toplevel').toString().trim();
  const branch = execSync('git branch --show-current').toString().trim();

  if (
    branch.startsWith('codex/refactor/') &&
    process.env['SKIP_SLICE_PRECOMMIT'] !== '1'
  ) {
    execFileSync(
      process.execPath,
      [path.join('scripts', 'pre-commit-slice.js')],
      {
        cwd: root,
        stdio: 'inherit',
      },
    );
  }

  // Run lint-staged with API directly
  const passed = await lintStaged({ cwd: root });

  // Exit with appropriate code
  process.exit(passed ? 0 : 1);
} catch {
  // Exit with error code
  process.exit(1);
}
