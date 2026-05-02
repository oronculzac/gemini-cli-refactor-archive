/**
 * @license
 * Copyright 2026 Google LLC
 * SPDX-License-Identifier: Apache-2.0
 */

import { existsSync } from 'node:fs';
import { mkdir, readFile, rm, writeFile } from 'node:fs/promises';
import { dirname, join } from 'node:path';
import { spawnSync } from 'node:child_process';
import process from 'node:process';

const repoRoot = process.cwd();
const workflowStateFiles = [
  'workflow/state/active-session.yaml',
  'workflow/state/decision-log.ndjson',
  'workflow/state/generated/CURRENT_SLICE.md',
  'workflow/state/generated/GIT_PREFLIGHT.md',
  'workflow/state/generated/NEXT_SESSION_PROMPT.md',
  'workflow/state/.session.lock',
];

async function snapshotFiles(paths) {
  const snapshots = new Map();

  for (const relativePath of paths) {
    const absolutePath = join(repoRoot, relativePath);
    if (!existsSync(absolutePath)) {
      snapshots.set(relativePath, undefined);
      continue;
    }

    snapshots.set(relativePath, await readFile(absolutePath));
  }

  return snapshots;
}

async function restoreFiles(snapshots) {
  for (const [relativePath, content] of snapshots.entries()) {
    const absolutePath = join(repoRoot, relativePath);
    if (content === undefined) {
      await rm(absolutePath, { force: true });
      continue;
    }

    await mkdir(dirname(absolutePath), { recursive: true });
    await writeFile(absolutePath, content);
  }
}

function runWorkflow(args) {
  const result = spawnSync('./scripts/workflow', args, {
    cwd: repoRoot,
    encoding: 'utf8',
  });
  if (result.error) {
    throw result.error;
  }
  return result;
}

function parseJsonOutput(result) {
  try {
    return result.stdout ? JSON.parse(result.stdout) : undefined;
  } catch {
    return undefined;
  }
}

function isIdleRefactorFlowSession(status) {
  const session = status?.session?.session;
  if (!session) {
    return false;
  }

  return (
    session.current_state === 'seeded' &&
    session.status === 'seeded' &&
    !session.slice_id &&
    !session.hypothesis
  );
}

async function main() {
  const statusResult = runWorkflow(['status', '--json']);
  const status = parseJsonOutput(statusResult);

  process.stdout.write('RefactorFlow side-by-side precommit check\n\n');
  if (isIdleRefactorFlowSession(status)) {
    process.stdout.write('state: seeded\n');
    process.stdout.write(
      'precommit: skipped because RefactorFlow has no active slice\n',
    );
    process.stdout.write(
      'existing docs:* checks remain authoritative until RefactorFlow is promoted.\n',
    );
    return;
  }

  const snapshots = await snapshotFiles(workflowStateFiles);
  let result;

  try {
    result = runWorkflow(['precommit', '--strict', '--json']);
  } finally {
    await restoreFiles(snapshots);
  }

  const parsed = parseJsonOutput(result);

  if (parsed) {
    const changedFiles = parsed.changedFiles ?? {};
    const generatedDocs = parsed.generatedDocs ?? {};
    const lineBudgets = generatedDocs.lineBudgets ?? {};
    const primaryFailure = parsed.primary_failure;

    process.stdout.write(`ok: ${parsed.ok === true ? 'true' : 'false'}\n`);
    if (primaryFailure) {
      process.stdout.write(
        `primary failure: ${primaryFailure.kind}: ${primaryFailure.message}\n`,
      );
    }
    process.stdout.write(
      `failed items: ${(parsed.failed_items ?? []).join(', ') || 'none'}\n`,
    );
    process.stdout.write(
      `source: ${changedFiles.sourceMode ?? 'unknown'}, changed: ${
        changedFiles.changedPaths?.length ?? 0
      }, out-of-scope: ${changedFiles.outOfScopeFiles?.length ?? 0}, unapproved protected: ${
        changedFiles.unapprovedProtectedSurfaceFiles?.length ?? 0
      }\n`,
    );
    process.stdout.write(
      `generated docs fresh: ${
        generatedDocs.freshness?.allMatch === true ? 'yes' : 'no'
      }, within budget: ${lineBudgets.all_within_budget === true ? 'yes' : 'no'}\n`,
    );
  } else if (result.stdout) {
    process.stdout.write(result.stdout);
  }
  if (result.stderr) {
    process.stderr.write(result.stderr);
  }

  process.stdout.write(
    `\nRefactorFlow exit code: ${result.status ?? 1} (informational only; existing docs:* checks remain authoritative).\n`,
  );
}

main().catch((error) => {
  process.stderr.write(
    `${error instanceof Error ? error.message : String(error)}\n`,
  );
  process.exitCode = 1;
});
