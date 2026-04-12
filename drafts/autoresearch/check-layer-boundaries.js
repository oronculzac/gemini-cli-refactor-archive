#!/usr/bin/env node
/**
 * @license
 * Copyright 2026 Google LLC
 * SPDX-License-Identifier: Apache-2.0
 */
/* global console, process */

/**
 * Draft starter skeleton.
 * Intended eventual target: scripts/autoresearch/eval/check-layer-boundaries.js
 *
 * This lives outside scripts/autoresearch/** on purpose because that surface is
 * treated as read-only in the current repo workflow.
 */

import fs from 'node:fs';
import path from 'node:path';
import {
  buildWorkspaceMaps,
  collectSourceFiles,
  incrementBucket,
  normalizePath,
  parseImports,
  readJson,
  repoRoot,
  resolveInternalSpecifier,
  toSortedObject,
  writeJson,
} from './lib/shared.js';

const DEFAULT_CONFIG_FILE = path.join(
  repoRoot,
  'drafts',
  'autoresearch',
  'config',
  'layer-boundaries.json',
);
const DEFAULT_BASELINE_FILE = path.join(
  repoRoot,
  '.artifacts',
  'autoresearch',
  'layer-boundaries-baseline.json',
);
const DEFAULT_REPORT_FILE = path.join(
  repoRoot,
  '.artifacts',
  'autoresearch',
  'layer-boundaries.json',
);

const updateBaseline = process.env.UPDATE_LAYER_BOUNDARIES_BASELINE === '1';
const strictMode = process.env.STRICT_LAYER_BOUNDARIES === '1';
const configFile =
  process.env.LAYER_BOUNDARIES_FILE?.trim() || DEFAULT_CONFIG_FILE;
const baselineFile =
  process.env.LAYER_BOUNDARIES_BASELINE_FILE?.trim() || DEFAULT_BASELINE_FILE;
const reportFile =
  process.env.LAYER_BOUNDARIES_REPORT_FILE?.trim() || DEFAULT_REPORT_FILE;

const DEFAULT_CONFIG = {
  schemaVersion: 1,
  zones: [],
  rules: [],
  allowlist: [],
};

function expandBraces(pattern) {
  const match = pattern.match(/\{([^{}]+)\}/);
  if (!match) {
    return [pattern];
  }

  const [token, inner] = match;
  const options = inner.split(',').map((value) => value.trim());
  const before = pattern.slice(0, match.index);
  const after = pattern.slice(match.index + token.length);
  return options.flatMap((option) =>
    expandBraces(`${before}${option}${after}`),
  );
}

function globToRegExp(pattern) {
  let regex = '^';
  for (let index = 0; index < pattern.length; index += 1) {
    const char = pattern[index];
    const next = pattern[index + 1];
    const nextNext = pattern[index + 2];
    if (char === '*' && next === '*' && nextNext === '/') {
      regex += '(?:.*/)?';
      index += 2;
      continue;
    }
    if (char === '*' && next === '*') {
      regex += '.*';
      index += 1;
      continue;
    }
    if (char === '*') {
      regex += '[^/]*';
      continue;
    }
    if (char === '?') {
      regex += '[^/]';
      continue;
    }
    if ('\\.^$+()[]|'.includes(char)) {
      regex += `\\${char}`;
      continue;
    }
    regex += char;
  }
  regex += '$';
  return new RegExp(regex);
}

function matchesAnyPattern(patterns, filePath) {
  return patterns.some((pattern) =>
    expandBraces(pattern).some((expanded) =>
      globToRegExp(expanded).test(filePath),
    ),
  );
}

function zoneForFile(relativeFile, zones) {
  return (
    zones.find((zone) => matchesAnyPattern(zone.include || [], relativeFile)) ||
    null
  );
}

function buildRuleMap(rules) {
  return new Map(rules.map((rule) => [rule.from, new Set(rule.allow || [])]));
}

function matchesAllowlist(violation, allowlist) {
  return allowlist.find((entry) => {
    if (entry.from && entry.from !== violation.importerFile) {
      return false;
    }
    if (entry.to && entry.to !== violation.targetFile) {
      return false;
    }
    if (entry.fromZone && entry.fromZone !== violation.importerZone) {
      return false;
    }
    if (entry.toZone && entry.toZone !== violation.targetZone) {
      return false;
    }
    if (entry.kind && entry.kind !== violation.kind) {
      return false;
    }
    return true;
  });
}

function loadBaseline(filePath) {
  const payload = readJson(filePath, { keys: [] });
  return new Set(Array.isArray(payload?.keys) ? payload.keys : []);
}

function writeBaseline(filePath, keys) {
  writeJson(filePath, {
    schemaVersion: 1,
    tool: 'check-layer-boundaries',
    generatedAt: new Date().toISOString(),
    keys: [...new Set(keys)].sort((left, right) => left.localeCompare(right)),
  });
}

function loadConfig() {
  return readJson(configFile, DEFAULT_CONFIG) || DEFAULT_CONFIG;
}

function main() {
  const config = loadConfig();
  const workspaceMaps = buildWorkspaceMaps();
  const sourceFiles = collectSourceFiles(workspaceMaps.packages);
  const baseline = loadBaseline(baselineFile);
  const allowlist = Array.isArray(config.allowlist) ? config.allowlist : [];
  const rules = buildRuleMap(config.rules || []);
  const violations = [];
  const byFromZone = new Map();
  const byToZone = new Map();
  const unmatchedFiles = [];

  for (const file of sourceFiles) {
    const importerFile = normalizePath(path.relative(repoRoot, file));
    const importerZone = zoneForFile(importerFile, config.zones || []);
    if (!importerZone) {
      unmatchedFiles.push(importerFile);
      continue;
    }

    const imports = parseImports(fs.readFileSync(file, 'utf8'));
    for (const entry of imports) {
      const targetAbsolute = resolveInternalSpecifier(
        file,
        entry.specifier,
        workspaceMaps,
      );
      if (!targetAbsolute) {
        continue;
      }

      const targetFile = normalizePath(path.relative(repoRoot, targetAbsolute));
      const targetZone = zoneForFile(targetFile, config.zones || []);
      if (!targetZone) {
        continue;
      }

      if (importerZone.name === targetZone.name) {
        continue;
      }

      const allowedTargets = rules.get(importerZone.name) || new Set();
      if (allowedTargets.has(targetZone.name)) {
        continue;
      }

      const violation = {
        key: `${importerFile} -> ${targetFile}`,
        importerFile,
        importerZone: importerZone.name,
        targetFile,
        targetZone: targetZone.name,
        specifier: entry.specifier,
        kind: 'forbidden-zone-import',
        status: 'new',
        rule: `${importerZone.name} may not depend on ${targetZone.name}`,
        allowlistReason: '',
      };

      const allowlistMatch = matchesAllowlist(violation, allowlist);
      if (allowlistMatch) {
        violation.status = 'allowlisted';
        violation.allowlistReason = allowlistMatch.reason || '';
      } else if (baseline.has(violation.key)) {
        violation.status = 'baseline';
      }

      incrementBucket(byFromZone, violation.importerZone);
      incrementBucket(byToZone, violation.targetZone);
      violations.push(violation);
    }
  }

  const newViolations = violations.filter((entry) => entry.status === 'new');
  const baselineViolations = violations.filter(
    (entry) => entry.status === 'baseline',
  );
  const allowlistedViolations = violations.filter(
    (entry) => entry.status === 'allowlisted',
  );
  const nonAllowlistedKeys = violations
    .filter((entry) => entry.status !== 'allowlisted')
    .map((entry) => entry.key);

  if (updateBaseline) {
    writeBaseline(baselineFile, nonAllowlistedKeys);
  }

  const report = {
    schemaVersion: 1,
    tool: 'check-layer-boundaries',
    generatedAt: new Date().toISOString(),
    mode: updateBaseline ? 'update-baseline' : 'check',
    configFile: normalizePath(path.relative(repoRoot, configFile)),
    summary: {
      filesScanned: sourceFiles.length,
      matchedFiles: sourceFiles.length - unmatchedFiles.length,
      zones: (config.zones || []).length,
      rules: (config.rules || []).length,
      totalViolations: violations.length,
      newViolations: newViolations.length,
      baselineViolations: baselineViolations.length,
      allowlistedViolations: allowlistedViolations.length,
      byFromZone: toSortedObject(byFromZone),
      byToZone: toSortedObject(byToZone),
      unmatchedFiles: unmatchedFiles.length,
      zoneCoveragePct:
        sourceFiles.length === 0
          ? 0
          : Number(
              (
                ((sourceFiles.length - unmatchedFiles.length) /
                  sourceFiles.length) *
                100
              ).toFixed(2),
            ),
    },
    violations: violations.sort((left, right) =>
      left.key.localeCompare(right.key),
    ),
    unmatchedFiles: unmatchedFiles.sort((left, right) =>
      left.localeCompare(right),
    ),
  };

  writeJson(reportFile, report);

  console.log('# Layer Boundary Check');
  console.log(`Files scanned: ${report.summary.filesScanned}`);
  console.log(`Zones: ${report.summary.zones}`);
  console.log(`Violations: ${report.summary.totalViolations}`);
  console.log(`New: ${report.summary.newViolations}`);
  console.log(`Baseline: ${report.summary.baselineViolations}`);
  console.log(`Allowlisted: ${report.summary.allowlistedViolations}`);
  console.log(`Unmatched files: ${report.summary.unmatchedFiles}`);
  console.log(`Report: ${reportFile}`);
  if (updateBaseline) {
    console.log(`Baseline updated: ${baselineFile}`);
    process.exit(0);
  }

  const nonAllowlistedCount = newViolations.length + baselineViolations.length;
  if (strictMode && nonAllowlistedCount > 0) {
    console.error(
      `FAIL: ${nonAllowlistedCount} non-allowlisted layer violation(s) detected.`,
    );
    process.exit(1);
  }

  if (newViolations.length > 0) {
    console.error(
      `FAIL: ${newViolations.length} new layer boundary violation(s) detected.`,
    );
    process.exit(1);
  }

  console.log('PASS: no new layer boundary violations detected.');
}

main();
