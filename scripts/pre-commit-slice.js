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
const CURRENT_VALIDATION_BLOCK_PATTERN = /^- validated for current\b/i;
const CURRENT_VALIDATION_BLOCK_PROBLEM =
  'current validation block marker (`- validated for current <slice>:`)';
const PRODUCT_VALIDATION_REQUIREMENTS = [
  {
    label: 'focused test command or skipped rationale',
    patterns: [/\bvitest run\b/i, /\bnpm\b.*\btest\b/i],
  },
  {
    label: 'touched package build command or skipped rationale',
    patterns: [/\bnpm run build\b/i],
  },
  {
    label: 'targeted eslint command or skipped rationale',
    patterns: [/\beslint\b/i],
  },
  {
    label: 'circular import advisory command or skipped rationale',
    patterns: [
      /\bautoresearch:eval:circular\b/i,
      /\bcheck-circular-imports\b/i,
    ],
  },
  {
    label: 'helper-name circular evidence or skipped rationale',
    patterns: [
      /\bhelper[- ]name grep\b/i,
      /\blive madge helper check\b/i,
      /\bhelper[- ]name circular evidence\b/i,
      /\bhelper grep\b/i,
      /\.artifacts\/autoresearch\/circular\.json\b/i,
      /\bcircular\.json\b/i,
    ],
  },
];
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

function hasEvidenceOrSkippedRationale(validationSection, requirement) {
  if (requirement.patterns.some((pattern) => pattern.test(validationSection))) {
    return true;
  }

  const labelWords = requirement.label
    .replace(/[^a-z0-9 ]/gi, ' ')
    .toLowerCase()
    .split(/\s+/)
    .filter((word) => word.length > 3);

  return validationSection.split('\n').some((line) => {
    const normalizedLine = line.toLowerCase();
    return (
      normalizedLine.includes('skipped') &&
      labelWords.some((word) => normalizedLine.includes(word))
    );
  });
}

function requiresProductValidationEvidence(primaryGroups) {
  return primaryGroups.some((group) => group.id.startsWith('package:'));
}

function extractCurrentValidationBlock(validationSection) {
  const lines = validationSection.split('\n');
  const startIndex = lines.findIndex((line) =>
    CURRENT_VALIDATION_BLOCK_PATTERN.test(line.trim()),
  );

  if (startIndex < 0) {
    return undefined;
  }

  const nextBlockIndex = lines.findIndex(
    (line, index) =>
      index > startIndex && CURRENT_VALIDATION_BLOCK_PATTERN.test(line.trim()),
  );

  return lines
    .slice(startIndex, nextBlockIndex < 0 ? undefined : nextBlockIndex)
    .join('\n');
}

export function collectValidationEvidenceProblems(
  handoffContent,
  { requireProductValidation = false } = {},
) {
  if (!requireProductValidation) {
    return [];
  }

  const validationSection = extractSection(handoffContent, 'Validation');
  const currentValidationBlock =
    extractCurrentValidationBlock(validationSection);
  if (!currentValidationBlock) {
    return [CURRENT_VALIDATION_BLOCK_PROBLEM];
  }

  return PRODUCT_VALIDATION_REQUIREMENTS.filter(
    (requirement) =>
      !hasEvidenceOrSkippedRationale(currentValidationBlock, requirement),
  ).map((requirement) => requirement.label);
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

  const validationEvidenceProblems = collectValidationEvidenceProblems(
    handoffContent,
    {
      requireProductValidation:
        requiresProductValidationEvidence(primaryGroups),
    },
  );

  if (validationEvidenceProblems.length > 0) {
    throw new Error(
      [
        'Pre-commit slice check failed: product-slice validation evidence is incomplete.',
        'Add concrete command evidence or an explicit skipped rationale to `## Validation` for:',
        ...validationEvidenceProblems.map((problem) => `- ${problem}`),
        `Run: npm run docs:current-slice -- --handoff ${handoffRelPath}`,
      ].join('\n'),
    );
  }

  const lines = [
    `Slice pre-commit check passed using ${sourceMode} files.`,
    `Groups in scope: ${groups.map((group) => group.label).join(', ')}`,
  ];

  if (requiresProductValidationEvidence(primaryGroups)) {
    lines.push('Product validation evidence is present in the active handoff.');
  }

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
