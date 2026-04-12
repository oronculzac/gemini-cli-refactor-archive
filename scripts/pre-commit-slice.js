/**
 * @license
 * Copyright 2026 Google LLC
 * SPDX-License-Identifier: Apache-2.0
 */

import { execFileSync } from 'node:child_process';
import { readdir, readFile } from 'node:fs/promises';
import path from 'node:path';
import process from 'node:process';

const repoRoot = process.cwd();
const docsProcessDir = path.join(repoRoot, 'docs', 'process');
const nodeBinary = process.execPath;
const ALLOWED_SIDECAR_GROUP_IDS = new Set(['process-workflow']);
const REQUIRED_HANDOFF_SECTIONS = [
  'Current Slice',
  'What Changed',
  'Validation',
  'Outcome',
  'Open Issues',
  'Next Step',
];

function getArgValue(name) {
  const index = process.argv.indexOf(name);
  return index >= 0 ? process.argv[index + 1] : undefined;
}

function hasArg(name) {
  return process.argv.includes(name);
}

async function findLatestHandoff() {
  const entries = await readdir(docsProcessDir);
  const handoffs = entries
    .filter(
      (entry) =>
        entry !== 'SESSION_HANDOFF_TEMPLATE.md' &&
        entry.startsWith('SESSION_HANDOFF_') &&
        entry.toLowerCase().endsWith('.md'),
    )
    .sort();

  if (handoffs.length === 0) {
    throw new Error('No SESSION_HANDOFF_*.md file found in docs/process.');
  }

  return path.join('docs', 'process', handoffs[handoffs.length - 1]);
}

function extractSection(content, heading) {
  const header = `## ${heading}`;
  const start = content.indexOf(header);
  if (start < 0) {
    return '';
  }

  const sectionStart = start + header.length;
  const remaining = content.slice(sectionStart);
  const nextHeaderOffset = remaining.search(/\n## /);
  const section =
    nextHeaderOffset >= 0 ? remaining.slice(0, nextHeaderOffset) : remaining;

  return section.trim();
}

function runNodeScript(scriptName, args) {
  return execFileSync(nodeBinary, [path.join('scripts', scriptName), ...args], {
    cwd: repoRoot,
    encoding: 'utf8',
    stdio: ['ignore', 'pipe', 'pipe'],
  });
}

function getAssistPayload(handoffRelPath, sourceMode) {
  const output = runNodeScript('closeout-assist.js', [
    '--json',
    `--${sourceMode}`,
    '--handoff',
    handoffRelPath,
  ]);
  return JSON.parse(output);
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

async function main() {
  const handoffRelPath =
    getArgValue('--handoff') ?? (await findLatestHandoff());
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

  try {
    runNodeScript('update-current-slice.js', [
      '--check',
      '--handoff',
      handoffRelPath,
    ]);
  } catch (error) {
    const message =
      error instanceof Error
        ? `${error.stdout ?? ''}${error.stderr ?? ''}`.trim()
        : String(error);
    throw new Error(
      ['Generated bootstrap docs are out of date.', message].join('\n\n'),
    );
  }

  const preferredSourceMode = hasArg('--dirty')
    ? 'dirty'
    : hasArg('--staged')
      ? 'staged'
      : 'staged';
  let assistPayload = getAssistPayload(handoffRelPath, preferredSourceMode);
  if (
    !hasArg('--dirty') &&
    !hasArg('--staged') &&
    assistPayload.groups.length === 0
  ) {
    assistPayload = getAssistPayload(handoffRelPath, 'dirty');
  }

  const { groups, activeGroupIds, sourceMode } = assistPayload;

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

  process.stdout.write(`${lines.join('\n')}\n`);
}

main().catch((error) => {
  process.stderr.write(
    `${error instanceof Error ? error.message : String(error)}\n`,
  );
  process.exitCode = 1;
});
