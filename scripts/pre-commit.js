/**
 * @license
 * Copyright 2025 Google LLC
 * SPDX-License-Identifier: Apache-2.0
 */

import { spawnSync } from 'node:child_process';
import process from 'node:process';
import { fileURLToPath } from 'node:url';
import lintStaged from 'lint-staged';
import { runPreCommitSlice } from './pre-commit-slice.js';

const REFACTOR_BRANCH_PREFIX = 'codex/refactor/';

function git(args, cwd) {
  const result = spawnSync('git', args, {
    cwd,
    encoding: 'utf8',
    stdio: ['ignore', 'pipe', 'pipe'],
  });

  if (result.error && !(result.error.code === 'EPERM' && result.status === 0)) {
    throw result.error;
  }

  if (result.status !== 0 || result.signal) {
    throw new Error(result.stderr || `git ${args.join(' ')} failed`);
  }

  return (result.stdout ?? '').trimEnd();
}

export function getPartiallyStagedFiles(statusOutput) {
  if (!statusOutput) {
    return [];
  }

  const partiallyStaged = statusOutput
    // Machine-readable status entries are NUL-delimited. Rename entries contain
    // an extra NUL between the destination and source path.
    // eslint-disable-next-line no-control-regex
    .split(/\x00(?=[ AMDRCU?!]{2} |$)/)
    .filter((line) => {
      const [index, workingTree] = line;
      return (
        index !== ' ' &&
        workingTree !== ' ' &&
        index !== '?' &&
        workingTree !== '?'
      );
    })
    .map((line) => line.slice(3).split('\x00')[0])
    .filter(Boolean);

  return [...new Set(partiallyStaged)];
}

export function getLintStagedOptionsForBranch(branch, partiallyStagedFiles) {
  if (!branch.startsWith(REFACTOR_BRANCH_PREFIX)) {
    return {};
  }

  if (partiallyStagedFiles.length > 0) {
    const formattedFiles = partiallyStagedFiles
      .sort()
      .map((file) => `- ${file}`)
      .join('\n');
    throw new Error(
      [
        'Partially staged files are not supported on `codex/refactor/*` branches.',
        'This workflow uses `lint-staged --no-stash` to avoid the broken stash path on dirty trees.',
        'Stage or unstage whole files before committing.',
        'Partially staged files:',
        formattedFiles,
      ].join('\n'),
    );
  }

  return {
    stash: false,
    revert: false,
  };
}

export async function main() {
  const root = git(['rev-parse', '--show-toplevel'], process.cwd());
  const branch = git(['branch', '--show-current'], root);

  if (
    branch.startsWith(REFACTOR_BRANCH_PREFIX) &&
    process.env['SKIP_SLICE_PRECOMMIT'] !== '1'
  ) {
    await runPreCommitSlice(['node', 'scripts/pre-commit-slice.js']);
  }

  const statusOutput = git(['status', '-z'], root);
  const partiallyStagedFiles = getPartiallyStagedFiles(statusOutput);
  const lintStagedOptions = {
    cwd: root,
    ...getLintStagedOptionsForBranch(branch, partiallyStagedFiles),
  };

  const passed = await lintStaged(lintStagedOptions);
  process.exitCode = passed ? 0 : 1;
}

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  main().catch((error) => {
    if (error instanceof Error && error.message) {
      console.error(error.message);
    }
    process.exitCode = 1;
  });
}
