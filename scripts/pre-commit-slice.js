/**
 * @license
 * Copyright 2026 Google LLC
 * SPDX-License-Identifier: Apache-2.0
 */

import { readFile } from 'node:fs/promises';
import path from 'node:path';
import process from 'node:process';
import { pathToFileURL } from 'node:url';
import { buildCloseoutAssistPayload } from './closeout-assist.js';
import { updateCurrentSlice } from './update-current-slice.js';
import {
  extractSection,
  findLatestHandoff,
  getArgValue,
  hasArg,
  repoRoot,
} from './workflow.js';

const ALLOWED_SIDECAR_GROUP_IDS = new Set(['process-workflow']);
const REQUIRED_HANDOFF_SECTIONS = [
  'Current Slice',
  'What Changed',
  'Validation',
  'Outcome',
  'Open Issues',
  'Next Step',
];

async function getAssistPayload(handoffRelPath, sourceMode) {
  return buildCloseoutAssistPayload({ handoffRelPath, sourceMode });
}

function isProcessWorkflowOnly(groups) {
  return (
    groups.length > 0 &&
    groups.every((group) => group.id === 'process-workflow')
  );
}

function collectSectionProblems(handoffContent) {
  const missing = [];
  const empty = [];

  for (const sectionName of REQUIRED_HANDOFF_SECTIONS) {
    const section = extractSection(handoffContent, sectionName);
    if (section === '') {
      if (handoffContent.includes(`## ${sectionName}`)) {
        empty.push(sectionName);
      } else {
        missing.push(sectionName);
      }
    }
  }

  return { missing, empty };
}

function summarizeGroups(groups) {
  return groups
    .map((group) => `- ${group.label}: ${group.paths.join(', ')}`)
    .join('\n');
}

function isDirectRun() {
  return (
    process.argv[1] &&
    import.meta.url === pathToFileURL(path.resolve(process.argv[1])).href
  );
}

export async function runPreCommitSlice(argv = process.argv) {
  const handoffRelPath =
    getArgValue(argv, '--handoff') ?? (await findLatestHandoff());
  const handoffContent = await readFile(
    path.join(repoRoot, handoffRelPath),
    'utf8',
  );
  const { missing, empty } = collectSectionProblems(handoffContent);

  if (missing.length > 0 || empty.length > 0) {
    const details = [];
    if (missing.length > 0) {
      details.push(
        'Missing sections:',
        ...missing.map((value) => `- ${value}`),
      );
    }
    if (empty.length > 0) {
      details.push('Empty sections:', ...empty.map((value) => `- ${value}`));
    }
    throw new Error(
      [
        `Active handoff is incomplete: ${handoffRelPath}`,
        ...details,
        'Update the handoff before committing this slice.',
      ].join('\n'),
    );
  }

  const preferredSourceMode = hasArg(argv, '--dirty')
    ? 'dirty'
    : hasArg(argv, '--staged')
      ? 'staged'
      : 'staged';
  let assistPayload = await getAssistPayload(
    handoffRelPath,
    preferredSourceMode,
  );
  if (
    !hasArg(argv, '--dirty') &&
    !hasArg(argv, '--staged') &&
    assistPayload.groups.length === 0
  ) {
    assistPayload = await getAssistPayload(handoffRelPath, 'dirty');
  }

  const { groups, activeGroupIds, sourceMode } = assistPayload;

  let skippedGeneratedDocsFreshnessCheck = false;
  try {
    await updateCurrentSlice(
      [
        'node',
        path.join('scripts', 'update-current-slice.js'),
        '--check',
        '--handoff',
        handoffRelPath,
      ],
      { quiet: true },
    );
  } catch (error) {
    if (!isProcessWorkflowOnly(groups)) {
      const message =
        error instanceof Error
          ? `${error.stdout ?? ''}${error.stderr ?? ''}`.trim()
          : String(error);
      throw new Error(
        ['Generated bootstrap docs are out of date.', message].join('\n\n'),
      );
    }
    skippedGeneratedDocsFreshnessCheck = true;
  }

  if (groups.length === 0) {
    throw new Error(
      [
        `No actionable ${sourceMode} files found for slice pre-commit checks.`,
        `Run: npm run docs:closeout-assist -- --handoff ${handoffRelPath}`,
      ].join('\n'),
    );
  }

  const primaryGroups = groups.filter(
    (group) => !ALLOWED_SIDECAR_GROUP_IDS.has(group.id),
  );

  if (primaryGroups.length > 1) {
    throw new Error(
      [
        `Pre-commit slice check failed: ${sourceMode} files span multiple primary groups.`,
        summarizeGroups(groups),
        `Run: npm run docs:closeout-assist -- --handoff ${handoffRelPath}`,
        'Stage one primary group at a time; `process-workflow` files may ride along as sidecars.',
      ].join('\n\n'),
    );
  }

  const lines = [
    `Slice pre-commit check passed using ${sourceMode} files.`,
    `Groups in scope: ${groups.map((group) => group.label).join(', ')}`,
  ];

  if (
    primaryGroups.length === 1 &&
    activeGroupIds.length > 0 &&
    !activeGroupIds.includes(primaryGroups[0].id)
  ) {
    const activeLabels = groups
      .filter((group) => activeGroupIds.includes(group.id))
      .map((group) => group.label);
    lines.push(
      `Note: staged primary group "${primaryGroups[0].label}" does not match the active handoff group(s): ${activeLabels.join(', ') || 'none inferred'}.`,
    );
  }

  if (skippedGeneratedDocsFreshnessCheck) {
    lines.push(
      'Note: skipped generated bootstrap doc freshness enforcement for a process-workflow-only staged set.',
    );
  }

  process.stdout.write(`${lines.join('\n')}\n`);
}

if (isDirectRun()) {
  runPreCommitSlice().catch((error) => {
    process.stderr.write(
      `${error instanceof Error ? error.message : String(error)}\n`,
    );
    process.exitCode = 1;
  });
}
