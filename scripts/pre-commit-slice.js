/**
 * @license
 * Copyright 2026 Google LLC
 * SPDX-License-Identifier: Apache-2.0
 */

import { readFile, stat } from 'node:fs/promises';
import path from 'node:path';
import process from 'node:process';
import { pathToFileURL } from 'node:url';
import { buildCloseoutAssistPayload } from './closeout-assist.js';
import {
  ACTIVE_SLICE_SCOPE_STATE_REL_PATH,
  isProtectedSurfacePath,
  scopeMatches,
  updateCurrentSlice,
} from './update-current-slice.js';
import {
  extractSection,
  findLatestHandoff,
  getArgValue,
  getDirtyStatusEntries,
  getStagedStatusEntries,
  hasArg,
  repoRoot,
} from './workflow.js';

const ALLOWED_SIDECAR_GROUP_IDS = new Set(['process-workflow']);
const AUTORESEARCH_ARTIFACTS_GROUP_ID = 'autoresearch-artifacts';
const CURRENT_VALIDATION_BLOCK_PATTERN = /^- validated for current\b/i;
const CURRENT_VALIDATION_BLOCK_PROBLEM =
  'current validation block marker (`- validated for current <slice>:`)';
const CIRCULAR_SLICE_PATTERN =
  /\b(?:circular dependency|circular import|cycle|cycles)\b/i;
const CIRCULAR_SLICE_ZERO_MATCH_PROBLEM =
  'target-cycle circular zero-match evidence with `matchingCycles: []` or returned-no-matches result';
const STALE_RERANK_TARGET_PROBLEM =
  'stale docs:rerank-circular evidence with unnormalized `packages/core/src/...` target output';
const EMPTY_FILE_ALLOWLIST_PATTERNS = [/^\.gitkeep$/i, /\/\.gitkeep$/i];
const KNOWN_ACCIDENTAL_EMPTY_FILE_PATTERNS = [
  /^\.codex(?:\/|$)/i,
  /(^|\/)\.geminiignore$/i,
  /(^|\/)\.gitignore$/i,
];
const PRODUCT_VALIDATION_REQUIREMENTS = [
  {
    label: 'focused test command or skipped rationale',
    patterns: [/\bvitest run\b/i, /\bnpm\b.*\btest\b/i],
  },
  {
    label: 'touched package build command or skipped rationale',
    patterns: [
      /\bnpm run build\b/i,
      /\bnpm\s+(?:--workspace(?:=|\s+)\S+|-w\s+\S+)\s+run\s+build\b/i,
    ],
  },
  {
    label: 'targeted eslint command or skipped rationale',
    patterns: [/\beslint\b/i],
  },
  {
    label:
      'circular import advisory command plus new-cycle metric or skipped rationale',
    allPatterns: [
      /\b(?:autoresearch:eval:circular|check-circular-imports)\b/i,
      /\b(?:\d+\s+)?new\s+circular\s+import\s+cycle(?:\(s\)|s)?\s+(?:detected\s+)?beyond\s+(?:the\s+)?(?:frozen\s+)?baseline\b|\b(?:\d+\s+)?new\s+cycles?\s+(?:detected\s+)?beyond\s+(?:the\s+)?(?:frozen\s+)?baseline\b|\bdetected=\d+,\s*baseline=\d+/i,
    ],
  },
  {
    label: 'helper-name circular zero-match evidence or skipped rationale',
    patterns: [
      /\brg\b[^\n]*\.artifacts\/autoresearch\/circular\.json[^\n]*returned no (?:helper-related cycle )?matches\b/i,
      /\blive madge helper check returned\b[\s\S]*matchingCycles"?\s*:\s*\[\s*\]/i,
      /\bhelper[- ]name circular evidence\b[\s\S]*matchingCycles"?\s*:\s*\[\s*\]/i,
    ],
  },
];
const SKIPPED_RATIONALE_LABEL_STOP_WORDS = new Set([
  'skip',
  'skipped',
  'rationale',
]);
const REQUIRED_HANDOFF_SECTIONS = [
  'Current Slice',
  'What Changed',
  'Validation',
  'Outcome',
  'Open Issues',
  'Next Step',
];
const SOURCE_HELPER_FILE_PATTERN = /\.(?:js|jsx|ts|tsx)$/;
const SOURCE_TEST_FILE_PATTERN = /(?:^|\/)[^/]+\.(?:test|spec)\.[jt]sx?$/;

async function readActiveSliceScopeState() {
  try {
    const content = await readFile(
      path.join(repoRoot, ACTIVE_SLICE_SCOPE_STATE_REL_PATH),
      'utf8',
    );
    const parsed = JSON.parse(content);
    if (!Array.isArray(parsed?.scopes)) {
      return undefined;
    }
    return {
      handoffRelPath: parsed.handoffRelPath,
      scopes: parsed.scopes,
    };
  } catch (error) {
    if (error instanceof Error && 'code' in error && error.code === 'ENOENT') {
      return undefined;
    }
    throw error;
  }
}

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
  if (
    requirement.allPatterns?.every((pattern) => pattern.test(validationSection))
  ) {
    return true;
  }

  if (
    requirement.patterns?.some((pattern) => pattern.test(validationSection))
  ) {
    return true;
  }

  const labelWords = requirement.label
    .replace(/[^a-z0-9 ]/gi, ' ')
    .toLowerCase()
    .split(/\s+/)
    .filter(
      (word) =>
        word.length > 3 && !SKIPPED_RATIONALE_LABEL_STOP_WORDS.has(word),
    );

  return validationSection.split('\n').some((line) => {
    const normalizedLine = line.toLowerCase();
    return (
      normalizedLine.includes('skipped') &&
      labelWords.some((word) => normalizedLine.includes(word))
    );
  });
}

function escapeRegExp(value) {
  return value.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

function splitValidationEvidenceChunks(validationSection) {
  const lines = validationSection.split('\n');
  const chunks = [];

  for (let index = 0; index < lines.length; index += 1) {
    const bulletMatch = /^(\s*)-\s+/.exec(lines[index]);
    if (!bulletMatch || bulletMatch[1].length === 0) {
      continue;
    }

    const indent = bulletMatch[1].length;
    const chunkLines = [lines[index]];
    for (
      let continuationIndex = index + 1;
      continuationIndex < lines.length;
      continuationIndex += 1
    ) {
      const continuationBulletMatch = /^(\s*)-\s+/.exec(
        lines[continuationIndex],
      );
      if (
        continuationBulletMatch &&
        continuationBulletMatch[1].length <= indent
      ) {
        break;
      }
      chunkLines.push(lines[continuationIndex]);
    }
    chunks.push(chunkLines.join('\n').trim());
  }

  if (chunks.length > 0) {
    return chunks.filter(Boolean);
  }

  return validationSection
    .split(/\n(?=-\s+)/)
    .map((chunk) => chunk.trim())
    .filter(Boolean);
}

function helperEvidenceTokens(filePath) {
  const baseName = path.basename(filePath);
  return [filePath, baseName, baseName.replace(/\.[^.]+$/, '')].filter(Boolean);
}

function chunkHasZeroMatchEvidence(chunk) {
  return (
    /matchingCycles"?\s*:\s*\[\s*\]/i.test(chunk) ||
    /returned no (?:helper-related cycle )?matches\b/i.test(chunk)
  );
}

function hasHelperSpecificCircularEvidence(validationSection, filePath) {
  const tokens = helperEvidenceTokens(filePath);
  return splitValidationEvidenceChunks(validationSection).some(
    (chunk) =>
      chunkHasZeroMatchEvidence(chunk) &&
      tokens.some((token) => new RegExp(escapeRegExp(token), 'i').test(chunk)),
  );
}

function hasStaleRerankTargetEvidence(validationSection) {
  return (
    /\bnpm run docs:rerank-circular\b/i.test(validationSection) &&
    /"target"\s*:\s*"packages\/core\/src\//i.test(validationSection)
  );
}

function requiresProductValidationEvidence(primaryGroups) {
  return primaryGroups.some((group) => group.id.startsWith('package:'));
}

function requiresTargetCycleEvidence(handoffContent) {
  return CIRCULAR_SLICE_PATTERN.test(
    extractSection(handoffContent, 'Current Slice'),
  );
}

function isNewProductSourceHelperPath(filePath) {
  return (
    SOURCE_HELPER_FILE_PATTERN.test(filePath) &&
    !filePath.endsWith('.d.ts') &&
    !SOURCE_TEST_FILE_PATTERN.test(filePath)
  );
}

function isAddedStatus(code) {
  return code === '??' || code.includes('A');
}

function isAllowlistedEmptyFile(filePath) {
  return EMPTY_FILE_ALLOWLIST_PATTERNS.some((pattern) =>
    pattern.test(filePath),
  );
}

function isKnownAccidentalEmptyFile(filePath) {
  return KNOWN_ACCIDENTAL_EMPTY_FILE_PATTERNS.some((pattern) =>
    pattern.test(filePath),
  );
}

async function collectEmptyAddedPaths(statusEntries) {
  const candidates = [
    ...new Set(
      statusEntries
        .filter((entry) => isAddedStatus(entry.code))
        .map((entry) => entry.path)
        .filter((filePath) => !isAllowlistedEmptyFile(filePath)),
    ),
  ].sort();
  const emptyPaths = [];

  for (const filePath of candidates) {
    try {
      const fileStats = await stat(path.join(repoRoot, filePath));
      if (fileStats.isFile() && fileStats.size === 0) {
        emptyPaths.push(filePath);
      }
    } catch (error) {
      if (
        !(error instanceof Error) ||
        !('code' in error) ||
        error.code !== 'ENOENT'
      ) {
        throw error;
      }
    }
  }

  return emptyPaths;
}

export function collectSliceSurfaceProblems({
  groups = [],
  ignoredPaths = [],
  emptyAddedPaths = [],
  protectedSurfacePaths = [],
  requireProductValidation = false,
} = {}) {
  const problems = [];
  const commitUnsafeIgnoredPaths = ignoredPaths.filter((filePath) =>
    filePath.startsWith('.codex'),
  );
  if (commitUnsafeIgnoredPaths.length > 0) {
    problems.push(
      `commit-unsafe ignored path(s) are present: ${commitUnsafeIgnoredPaths.join(', ')}`,
    );
  }

  const hasAutoresearchArtifacts = groups.some(
    (group) => group.id === AUTORESEARCH_ARTIFACTS_GROUP_ID,
  );
  const hasNonAutoresearchGroup = groups.some(
    (group) => group.id !== AUTORESEARCH_ARTIFACTS_GROUP_ID,
  );
  if (hasAutoresearchArtifacts && hasNonAutoresearchGroup) {
    problems.push(
      '`.artifacts/autoresearch/**` changes must be committed alone; keep generated advisory artifacts out of product and process commits.',
    );
  }

  const unsafeEmptyPaths = emptyAddedPaths.filter(
    (filePath) =>
      requireProductValidation || isKnownAccidentalEmptyFile(filePath),
  );
  if (unsafeEmptyPaths.length > 0) {
    problems.push(
      `new empty file(s) look accidental: ${unsafeEmptyPaths.join(', ')}`,
    );
  }

  if (protectedSurfacePaths.length > 0) {
    problems.push(
      [
        'protected refactor/evaluation surface path(s) cannot be committed by slice workflow:',
        ...protectedSurfacePaths.map((filePath) => `- ${filePath}`),
        'Protected surfaces: program.md, results.tsv, baseline/**, harness/**, scripts/autoresearch/**, docs/refactor/**.',
      ].join('\n'),
    );
  }

  return problems;
}

export function collectScopeProblems({
  handoffRelPath,
  primaryGroups = [],
  requireProductValidation = false,
  scopeState,
} = {}) {
  if (!requireProductValidation) {
    return [];
  }

  if (!scopeState) {
    return [
      `active slice scope state is missing; run docs:start-slice with --scope so ${ACTIVE_SLICE_SCOPE_STATE_REL_PATH} records the writable scope`,
    ];
  }

  if (scopeState.handoffRelPath !== handoffRelPath) {
    return [
      `active slice scope state belongs to ${scopeState.handoffRelPath}; expected ${handoffRelPath}. Rerun docs:start-slice with the intended handoff and exact --scope paths instead of manually editing ${ACTIVE_SLICE_SCOPE_STATE_REL_PATH}`,
    ];
  }

  if (!Array.isArray(scopeState.scopes) || scopeState.scopes.length === 0) {
    return [
      `active slice scope state has no scopes; rerun docs:start-slice with --scope`,
    ];
  }

  const productPaths = primaryGroups
    .filter((group) => group.id.startsWith('package:'))
    .flatMap((group) => group.paths);
  const outsideScope = productPaths
    .filter(
      (filePath) =>
        !scopeState.scopes.some((scope) => scopeMatches(filePath, scope)),
    )
    .sort();

  if (outsideScope.length === 0) {
    return [];
  }

  return [
    [
      'product file(s) are outside the declared writable scope:',
      ...outsideScope.map((filePath) => `- ${filePath}`),
      `Declared scope(s): ${scopeState.scopes.join(', ')}`,
    ].join('\n'),
  ];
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
  { requireProductValidation = false, newHelperPaths = [] } = {},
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

  const requirementProblems = PRODUCT_VALIDATION_REQUIREMENTS.filter(
    (requirement) =>
      !hasEvidenceOrSkippedRationale(currentValidationBlock, requirement),
  ).map((requirement) => requirement.label);

  const helperProblems = [...new Set(newHelperPaths)]
    .sort()
    .filter(
      (filePath) =>
        !hasHelperSpecificCircularEvidence(currentValidationBlock, filePath),
    )
    .map(
      (filePath) => `helper-name circular zero-match evidence for ${filePath}`,
    );

  const targetCycleProblems =
    requiresTargetCycleEvidence(handoffContent) &&
    !splitValidationEvidenceChunks(currentValidationBlock).some(
      chunkHasZeroMatchEvidence,
    )
      ? [CIRCULAR_SLICE_ZERO_MATCH_PROBLEM]
      : [];
  const staleRerankProblems = hasStaleRerankTargetEvidence(
    currentValidationBlock,
  )
    ? [STALE_RERANK_TARGET_PROBLEM]
    : [];

  return [
    ...requirementProblems,
    ...helperProblems,
    ...targetCycleProblems,
    ...staleRerankProblems,
  ];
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

  const { groups, activeGroupIds, ignoredPaths, sourceMode } = assistPayload;
  const primaryGroups = groups.filter(
    (group) => !ALLOWED_SIDECAR_GROUP_IDS.has(group.id),
  );
  const requireProductValidation =
    requiresProductValidationEvidence(primaryGroups);
  const statusEntries =
    sourceMode === 'staged'
      ? getStagedStatusEntries()
      : getDirtyStatusEntries();
  const emptyAddedPaths = await collectEmptyAddedPaths(statusEntries);
  const protectedSurfacePaths = [
    ...new Set(
      statusEntries.map((entry) => entry.path).filter(isProtectedSurfacePath),
    ),
  ].sort();
  const sliceSurfaceProblems = collectSliceSurfaceProblems({
    groups,
    ignoredPaths,
    emptyAddedPaths,
    protectedSurfacePaths,
    requireProductValidation,
  });
  const scopeProblems = collectScopeProblems({
    handoffRelPath,
    primaryGroups,
    requireProductValidation,
    scopeState: await readActiveSliceScopeState(),
  });

  if (sliceSurfaceProblems.length > 0 || scopeProblems.length > 0) {
    throw new Error(
      [
        `Pre-commit slice check failed: ${sourceMode} files include commit-unsafe sidecars or scope drift.`,
        ...sliceSurfaceProblems.map((problem) => `- ${problem}`),
        ...scopeProblems.map((problem) => `- ${problem}`),
        'Split or remove those files before committing this slice.',
      ].join('\n'),
    );
  }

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

  const productGroupPaths = new Set(
    primaryGroups
      .filter((group) => group.id.startsWith('package:'))
      .flatMap((group) => group.paths),
  );
  const newHelperPaths = statusEntries
    .filter((entry) => isAddedStatus(entry.code))
    .map((entry) => entry.path)
    .filter((filePath) => productGroupPaths.has(filePath))
    .filter(isNewProductSourceHelperPath)
    .sort();
  const validationEvidenceProblems = collectValidationEvidenceProblems(
    handoffContent,
    { requireProductValidation, newHelperPaths },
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

  if (requireProductValidation) {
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
