#!/usr/bin/env node
/**
 * @license
 * Copyright 2026 Google LLC
 * SPDX-License-Identifier: Apache-2.0
 */
/* global console, process */

/**
 * Draft starter skeleton.
 * Intended eventual target: scripts/autoresearch/eval/score-architecture.js
 *
 * This lives outside scripts/autoresearch/** on purpose because that surface is
 * treated as read-only in the current repo workflow.
 */

import fs from 'node:fs';
import { createHash } from 'node:crypto';
import path from 'node:path';
import {
  buildWorkspaceMaps,
  collectSourceFiles,
  countLines,
  normalizePath,
  parseImports,
  readJson,
  repoRoot,
  resolveInternalSpecifier,
  safeNumber,
  writeJson,
} from './lib/shared.js';

const DEFAULT_REPORT_FILE = path.join(
  repoRoot,
  '.artifacts',
  'autoresearch',
  'architecture-score.json',
);
const DEFAULT_BASELINE_FILE = path.join(
  repoRoot,
  '.artifacts',
  'autoresearch',
  'architecture-score-baseline.json',
);
const DEFAULT_DEEP_REPORT = path.join(
  repoRoot,
  '.artifacts',
  'autoresearch',
  'deep-imports.json',
);
const DEFAULT_LAYER_REPORT = path.join(
  repoRoot,
  '.artifacts',
  'autoresearch',
  'layer-boundaries.json',
);
const DEFAULT_CIRCULAR_REPORT = path.join(
  repoRoot,
  '.artifacts',
  'autoresearch',
  'circular.json',
);

const reportFile =
  process.env.ARCHITECTURE_REPORT_FILE?.trim() || DEFAULT_REPORT_FILE;
const baselineFile =
  process.env.ARCHITECTURE_SCORE_BASELINE_FILE?.trim() || DEFAULT_BASELINE_FILE;
const deepReportFile =
  process.env.DEEP_IMPORT_REPORT_FILE?.trim() || DEFAULT_DEEP_REPORT;
const layerReportFile =
  process.env.LAYER_BOUNDARIES_REPORT_FILE?.trim() || DEFAULT_LAYER_REPORT;
const circularReportFile =
  process.env.CIRCULAR_REPORT_FILE?.trim() || DEFAULT_CIRCULAR_REPORT;
const updateBaseline = process.env.UPDATE_ARCHITECTURE_SCORE_BASELINE === '1';
const SCORE_BASELINE_SCHEMA_VERSION = 2;
const SCORE_BASELINE_METADATA_VERSION = 1;

const DEFAULT_HOTSPOTS = [
  'packages/core/src/tools/tools.ts',
  'packages/core/src/config/config.ts',
  'packages/core/src/tools/memoryTool.ts',
  'packages/core/src/tools/modifiable-tool.ts',
  'packages/core/src/index.ts',
];

function getHotspots() {
  const raw = process.env.ARCHITECTURE_HOTSPOTS?.trim();
  if (!raw) {
    return DEFAULT_HOTSPOTS;
  }
  return raw
    .split(',')
    .map((value) => value.trim())
    .filter(Boolean);
}

function fingerprintText(value) {
  return createHash('sha256').update(value).digest('hex').slice(0, 16);
}

function normalizeRepoRelativePath(filePath) {
  if (typeof filePath !== 'string' || !filePath.trim()) {
    return '';
  }
  const trimmed = filePath.trim();
  return normalizePath(
    path.isAbsolute(trimmed) ? path.relative(repoRoot, trimmed) : trimmed,
  );
}

function fingerprintRepoFile(filePath) {
  const normalizedPath = normalizeRepoRelativePath(filePath);
  if (!normalizedPath) {
    return '';
  }

  const absolutePath = path.join(repoRoot, normalizedPath);
  if (!fs.existsSync(absolutePath) || !fs.statSync(absolutePath).isFile()) {
    return '';
  }

  return fingerprintText(fs.readFileSync(absolutePath, 'utf8'));
}

function collectBaselineMetadata(hotspots, layerReport) {
  const normalizedHotspots = [...hotspots];
  const layerConfigFile = normalizeRepoRelativePath(
    layerReport?.configFile || '',
  );

  return {
    schemaVersion: SCORE_BASELINE_METADATA_VERSION,
    hotspots: normalizedHotspots,
    hotspotsFingerprint: fingerprintText(JSON.stringify(normalizedHotspots)),
    layerConfigFile,
    layerConfigFingerprint: layerConfigFile
      ? fingerprintRepoFile(layerConfigFile)
      : '',
  };
}

function loadBaselineInfo(filePath, fallbackSnapshot) {
  const raw = readJson(filePath, null);
  if (!raw) {
    return {
      exists: false,
      raw: null,
      snapshot: fallbackSnapshot,
      metadata: null,
      schemaVersion: 0,
    };
  }

  return {
    exists: true,
    raw,
    snapshot: {
      deepImports: Object.prototype.hasOwnProperty.call(raw, 'deepImports')
        ? safeNumber(raw.deepImports)
        : fallbackSnapshot.deepImports,
      layerViolations: Object.prototype.hasOwnProperty.call(
        raw,
        'layerViolations',
      )
        ? safeNumber(raw.layerViolations)
        : fallbackSnapshot.layerViolations,
      circulars: Object.prototype.hasOwnProperty.call(raw, 'circulars')
        ? safeNumber(raw.circulars)
        : fallbackSnapshot.circulars,
      hotspots:
        raw?.hotspots && typeof raw.hotspots === 'object'
          ? raw.hotspots
          : fallbackSnapshot.hotspots,
    },
    metadata:
      raw?.metadata && typeof raw.metadata === 'object' ? raw.metadata : null,
    schemaVersion: safeNumber(raw?.schemaVersion),
  };
}

function buildBaselinePayload(snapshot, metadata) {
  return {
    schemaVersion: SCORE_BASELINE_SCHEMA_VERSION,
    tool: 'score-architecture',
    generatedAt: new Date().toISOString(),
    metadata,
    deepImports: snapshot.deepImports,
    layerViolations: snapshot.layerViolations,
    circulars: snapshot.circulars,
    hotspots: snapshot.hotspots,
  };
}

function formatBaselineReason(label, baselineValue, currentValue) {
  return `${label} changed from ${baselineValue || '<none>'} to ${currentValue || '<none>'}.`;
}

function detectBaselineDrift(baselineInfo, currentMetadata) {
  const reasons = [];

  if (!baselineInfo.exists) {
    reasons.push(
      'Architecture score baseline does not exist yet. Generate one with UPDATE_ARCHITECTURE_SCORE_BASELINE=1 before comparing slices.',
    );
    return { stale: true, reasons };
  }

  if (!baselineInfo.metadata) {
    reasons.push(
      'Architecture score baseline predates input fingerprint metadata. Regenerate it with UPDATE_ARCHITECTURE_SCORE_BASELINE=1.',
    );
    return { stale: true, reasons };
  }

  const baselineMetadata = baselineInfo.metadata;
  if (safeNumber(baselineInfo.schemaVersion) < SCORE_BASELINE_SCHEMA_VERSION) {
    reasons.push(
      `Architecture score baseline schema is older than the current scorer (${baselineInfo.schemaVersion} < ${SCORE_BASELINE_SCHEMA_VERSION}).`,
    );
  }
  if (
    safeNumber(baselineMetadata.schemaVersion) > 0 &&
    safeNumber(baselineMetadata.schemaVersion) < SCORE_BASELINE_METADATA_VERSION
  ) {
    reasons.push(
      `Architecture score baseline metadata schema is older than the current scorer (${baselineMetadata.schemaVersion} < ${SCORE_BASELINE_METADATA_VERSION}).`,
    );
  }

  if (
    (baselineMetadata.hotspotsFingerprint || '') !==
    currentMetadata.hotspotsFingerprint
  ) {
    reasons.push('Hotspot list changed since the baseline was recorded.');
  }
  if (
    (baselineMetadata.layerConfigFile || '') !== currentMetadata.layerConfigFile
  ) {
    reasons.push(
      formatBaselineReason(
        'Layer config path',
        baselineMetadata.layerConfigFile || '',
        currentMetadata.layerConfigFile || '',
      ),
    );
  }
  if (
    (baselineMetadata.layerConfigFingerprint || '') !==
    currentMetadata.layerConfigFingerprint
  ) {
    reasons.push(
      'Layer config contents changed since the baseline was recorded.',
    );
  }

  return {
    stale: reasons.length > 0,
    reasons,
  };
}

function collectHotspotMetrics(hotspots) {
  const workspaceMaps = buildWorkspaceMaps();
  const sourceFiles = collectSourceFiles(workspaceMaps.packages);
  const hotspotMap = new Map(
    hotspots.map((relativePath) => [
      relativePath,
      {
        file: relativePath,
        absoluteFile: path.join(repoRoot, relativePath),
        importers: new Set(),
        loc: countLines(path.join(repoRoot, relativePath)),
      },
    ]),
  );

  for (const sourceFile of sourceFiles) {
    const imports = parseImports(fs.readFileSync(sourceFile, 'utf8'));
    for (const entry of imports) {
      const resolved = resolveInternalSpecifier(
        sourceFile,
        entry.specifier,
        workspaceMaps,
      );
      if (!resolved) {
        continue;
      }
      const relativeResolved = normalizePath(path.relative(repoRoot, resolved));
      const hotspot = hotspotMap.get(relativeResolved);
      if (!hotspot) {
        continue;
      }
      hotspot.importers.add(normalizePath(path.relative(repoRoot, sourceFile)));
    }
  }

  return Object.fromEntries(
    [...hotspotMap.entries()].map(([relativePath, value]) => [
      relativePath,
      {
        directImporters: value.importers.size,
        loc: value.loc,
      },
    ]),
  );
}

function currentCountFromDeepReport(report) {
  if (!report?.summary) {
    return 0;
  }
  const summary = report.summary;
  const current =
    safeNumber(summary.newViolations) + safeNumber(summary.baselineViolations);
  return current || safeNumber(summary.totalViolations);
}

function currentCountFromLayerReport(report) {
  if (!report?.summary) {
    return 0;
  }
  const summary = report.summary;
  const current =
    safeNumber(summary.newViolations) + safeNumber(summary.baselineViolations);
  return current || safeNumber(summary.totalViolations);
}

function currentCountFromCircularReport(report) {
  if (!report?.summary) {
    return 0;
  }
  const summary = report.summary;
  return (
    safeNumber(summary.detected) ||
    safeNumber(summary.current) ||
    safeNumber(summary.circular) ||
    0
  );
}

function scoreDelta(current, baseline, negativeWeight, positiveWeight) {
  const delta = current - baseline;
  if (delta > 0) {
    return delta * negativeWeight;
  }
  if (delta < 0) {
    return Math.abs(delta) * positiveWeight;
  }
  return 0;
}

function scoreHotspot(currentMetric, baselineMetric) {
  const importerDelta =
    safeNumber(currentMetric?.directImporters) -
    safeNumber(baselineMetric?.directImporters);
  const locDelta =
    safeNumber(currentMetric?.loc) - safeNumber(baselineMetric?.loc);

  const importerScore =
    importerDelta > 0 ? importerDelta * -2 : Math.abs(importerDelta) * 1;
  let locScore = 0;
  if (locDelta >= 25) {
    locScore = -Math.floor(locDelta / 25);
  } else if (locDelta <= -25) {
    locScore = Math.floor(Math.abs(locDelta) / 25);
  }

  return {
    importerDelta,
    locDelta,
    score: importerScore + locScore,
  };
}

function determineVerdict(score) {
  if (score >= 15) {
    return 'better';
  }
  if (score <= -15) {
    return 'worse';
  }
  return 'flat';
}

function buildRecommendations(metrics) {
  const recommendations = [];

  if (metrics.circulars.delta > 0) {
    recommendations.push({
      priority: 1,
      title: 'Discard or reshape the slice',
      reason: 'Circular dependency count increased above baseline.',
      suggestedNextSlice:
        'Return to a smaller graph-neutral seam before attempting further extraction.',
    });
  }

  if (metrics.deepImports.delta > 0) {
    recommendations.push({
      priority: 2,
      title: 'Reduce deep-import debt',
      reason:
        'Deep imports increased, which means boundaries are still being bypassed.',
      suggestedNextSlice:
        "Add or use a narrow public export instead of importing another package's src path.",
    });
  }

  if (metrics.layerViolations.delta > 0) {
    recommendations.push({
      priority: 3,
      title: 'Reinforce dependency direction',
      reason: 'Layer boundary violations increased.',
      suggestedNextSlice:
        'Move the dependency behind an adapter or split the contract from runtime ownership.',
    });
  }

  const hotspotEntries = Object.entries(metrics.hotspots)
    .map(([file, info]) => ({ file, ...info }))
    .sort((left, right) => right.score - left.score);

  const worstHotspot = hotspotEntries.find(
    (entry) => entry.importers.delta > 0 || entry.loc.delta > 0,
  );
  if (worstHotspot) {
    recommendations.push({
      priority: 4,
      title: `Target hotspot: ${worstHotspot.file}`,
      reason:
        'This hotspot grew in direct importer count or file size relative to baseline.',
      suggestedNextSlice:
        'Prefer a pressure-reducing seam here before attempting another package split.',
    });
  }

  if (!recommendations.length) {
    recommendations.push({
      priority: 1,
      title: 'Architecture trend is stable',
      reason: 'No tracked structural metric worsened relative to baseline.',
      suggestedNextSlice:
        'Continue with the current seam and tighten reporting coverage where needed.',
    });
  }

  return recommendations.sort((left, right) => left.priority - right.priority);
}

function buildCaveats(metrics, layerReport, baselineStatus) {
  const caveats = [];
  if (baselineStatus.stale) {
    for (const reason of baselineStatus.reasons) {
      caveats.push(
        `Architecture score baseline is stale for this comparison. ${reason}`,
      );
    }
  }

  const hotspotScores = Object.values(metrics.hotspots).map(
    (hotspot) => hotspot.score,
  );
  const layerOnlyShift =
    metrics.layerViolations.delta !== 0 &&
    metrics.deepImports.delta === 0 &&
    metrics.circulars.delta === 0 &&
    hotspotScores.every((score) => score === 0);

  if (layerOnlyShift) {
    const coverage = safeNumber(layerReport?.summary?.zoneCoveragePct);
    const matchedFiles = safeNumber(layerReport?.summary?.matchedFiles);
    const scannedFiles = safeNumber(layerReport?.summary?.filesScanned);
    const coverageHint =
      coverage > 0 || matchedFiles > 0
        ? ` Current layer-report coverage is ${coverage || 0}% (${matchedFiles}/${scannedFiles} files matched).`
        : '';

    caveats.push(
      `Layer-violation delta is the only changing metric in this scorecard.${coverageHint} If the layer zone model or its baseline changed, rebaseline the architecture score before treating this delta as a code improvement.`,
    );
  }

  return caveats;
}

function main() {
  const hotspots = getHotspots();
  const deepReport = readJson(deepReportFile, null);
  const layerReport = readJson(layerReportFile, null);
  const circularReport = readJson(circularReportFile, null);
  const baselineMetadata = collectBaselineMetadata(hotspots, layerReport);
  const currentSnapshot = {
    deepImports: currentCountFromDeepReport(deepReport),
    layerViolations: currentCountFromLayerReport(layerReport),
    circulars: currentCountFromCircularReport(circularReport),
    hotspots: collectHotspotMetrics(hotspots),
  };

  const baselineInfo = loadBaselineInfo(baselineFile, currentSnapshot);
  const baselineSnapshot = baselineInfo.snapshot;
  const baselineStatus = detectBaselineDrift(baselineInfo, baselineMetadata);

  if (updateBaseline) {
    writeJson(
      baselineFile,
      buildBaselinePayload(currentSnapshot, baselineMetadata),
    );
  }

  const metrics = {
    deepImports: {
      current: currentSnapshot.deepImports,
      baseline: safeNumber(baselineSnapshot.deepImports),
      delta:
        currentSnapshot.deepImports - safeNumber(baselineSnapshot.deepImports),
      score: scoreDelta(
        currentSnapshot.deepImports,
        safeNumber(baselineSnapshot.deepImports),
        -8,
        4,
      ),
    },
    layerViolations: {
      current: currentSnapshot.layerViolations,
      baseline: safeNumber(baselineSnapshot.layerViolations),
      delta:
        currentSnapshot.layerViolations -
        safeNumber(baselineSnapshot.layerViolations),
      score: scoreDelta(
        currentSnapshot.layerViolations,
        safeNumber(baselineSnapshot.layerViolations),
        -15,
        8,
      ),
    },
    circulars: {
      current: currentSnapshot.circulars,
      baseline: safeNumber(baselineSnapshot.circulars),
      delta: currentSnapshot.circulars - safeNumber(baselineSnapshot.circulars),
      score: scoreDelta(
        currentSnapshot.circulars,
        safeNumber(baselineSnapshot.circulars),
        -25,
        10,
      ),
    },
    hotspots: {},
  };

  for (const hotspot of hotspots) {
    const currentMetric = currentSnapshot.hotspots[hotspot] || {
      directImporters: 0,
      loc: 0,
    };
    const baselineMetric = baselineSnapshot.hotspots?.[hotspot] || {
      directImporters: 0,
      loc: 0,
    };
    const scored = scoreHotspot(currentMetric, baselineMetric);
    metrics.hotspots[hotspot] = {
      directImporters: {
        current: safeNumber(currentMetric.directImporters),
        baseline: safeNumber(baselineMetric.directImporters),
        delta: scored.importerDelta,
      },
      loc: {
        current: safeNumber(currentMetric.loc),
        baseline: safeNumber(baselineMetric.loc),
        delta: scored.locDelta,
      },
      score: scored.score,
      importers: {
        delta: scored.importerDelta,
      },
    };
  }

  const totalScore =
    metrics.deepImports.score +
    metrics.layerViolations.score +
    metrics.circulars.score +
    Object.values(metrics.hotspots).reduce(
      (sum, hotspot) => sum + hotspot.score,
      0,
    );
  const caveats = buildCaveats(metrics, layerReport, baselineStatus);

  const report = {
    schemaVersion: 1,
    tool: 'score-architecture',
    generatedAt: new Date().toISOString(),
    summary: {
      score: totalScore,
      verdict: determineVerdict(totalScore),
      blocking: false,
      baselineStale: baselineStatus.stale,
    },
    inputs: {
      deepImportsReport: normalizePath(path.relative(repoRoot, deepReportFile)),
      layersReport: normalizePath(path.relative(repoRoot, layerReportFile)),
      layerConfigFile: layerReport?.configFile || '',
      layerConfigFingerprint: baselineMetadata.layerConfigFingerprint,
      hotspotsFingerprint: baselineMetadata.hotspotsFingerprint,
      circularReport: normalizePath(
        path.relative(repoRoot, circularReportFile),
      ),
      baselineFile: normalizePath(path.relative(repoRoot, baselineFile)),
    },
    baselineStatus: {
      stale: baselineStatus.stale,
      reasons: baselineStatus.reasons,
      schemaVersion: baselineInfo.schemaVersion,
      metadata: baselineInfo.metadata,
    },
    metrics,
    caveats,
    recommendations: buildRecommendations(metrics),
  };

  writeJson(reportFile, report);

  console.log('# Architecture Scorecard');
  console.log(`Score: ${report.summary.score}`);
  console.log(`Verdict: ${report.summary.verdict}`);
  console.log(`Baseline stale: ${report.summary.baselineStale ? 'yes' : 'no'}`);
  for (const caveat of report.caveats) {
    console.log(`Caveat: ${caveat}`);
  }
  console.log(`Report: ${reportFile}`);
  if (updateBaseline) {
    console.log(`Baseline updated: ${baselineFile}`);
  }
}

main();
