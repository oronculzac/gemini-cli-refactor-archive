#!/usr/bin/env node
/**
 * @license
 * Copyright 2026 Google LLC
 * SPDX-License-Identifier: Apache-2.0
 */
/* global console, process */

/**
 * Draft starter skeleton.
 * Intended eventual target: scripts/autoresearch/eval/check-deep-imports.js
 *
 * This lives outside scripts/autoresearch/** on purpose because that surface is
 * treated as read-only in the current repo workflow.
 */

import fs from 'node:fs';
import path from 'node:path';
import {
  buildWorkspaceMaps,
  collectSourceFiles,
  findOwningPackage,
  incrementBucket,
  normalizePath,
  parseImports,
  readJson,
  repoRoot,
  resolveRelativeImport,
  toSortedObject,
  writeJson,
} from './lib/shared.js';

const DEFAULT_BASELINE_FILE = path.join(
  repoRoot,
  '.artifacts',
  'autoresearch',
  'deep-import-baseline.json',
);
const DEFAULT_REPORT_FILE = path.join(
  repoRoot,
  '.artifacts',
  'autoresearch',
  'deep-imports.json',
);
const DEFAULT_ALLOWLIST_FILE = path.join(
  repoRoot,
  'drafts',
  'autoresearch',
  'config',
  'deep-import-allowlist.json',
);

const updateBaseline = process.env.UPDATE_DEEP_IMPORT_BASELINE === '1';
const strictMode = process.env.STRICT_DEEP_IMPORTS === '1';
const baselineFile =
  process.env.DEEP_IMPORT_BASELINE_FILE?.trim() || DEFAULT_BASELINE_FILE;
const reportFile =
  process.env.DEEP_IMPORT_REPORT_FILE?.trim() || DEFAULT_REPORT_FILE;
const allowlistFile =
  process.env.DEEP_IMPORT_ALLOWLIST_FILE?.trim() || DEFAULT_ALLOWLIST_FILE;

function classifyDeepImport(
  importerFile,
  importerPackage,
  specifier,
  workspaceMaps,
) {
  const sortedPackageNames = [...workspaceMaps.packageNameToDir.keys()].sort(
    (left, right) => right.length - left.length,
  );

  for (const packageName of sortedPackageNames) {
    if (specifier === packageName) {
      return null;
    }
    if (specifier.startsWith(`${packageName}/src/`)) {
      return {
        kind: 'package-src',
        targetPackage: packageName,
        targetFile: null,
        key: `${normalizePath(importerFile)} -> ${specifier}`,
      };
    }
    if (specifier.startsWith(`${packageName}/dist/`)) {
      return {
        kind: 'package-dist',
        targetPackage: packageName,
        targetFile: null,
        key: `${normalizePath(importerFile)} -> ${specifier}`,
      };
    }
  }

  const resolved = resolveRelativeImport(importerFile, specifier);
  if (!resolved) {
    return null;
  }

  const targetPackage = findOwningPackage(
    resolved,
    workspaceMaps.packageDirsByLength,
  );
  if (!targetPackage || targetPackage.name === importerPackage.name) {
    return null;
  }

  return {
    kind: 'cross-package-relative',
    targetPackage: targetPackage.name,
    targetFile: normalizePath(path.relative(repoRoot, resolved)),
    key: `${normalizePath(importerFile)} -> ${normalizePath(path.relative(repoRoot, resolved))}`,
  };
}

function loadAllowlist(filePath) {
  const payload = readJson(filePath, { allow: [] });
  return Array.isArray(payload?.allow) ? payload.allow : [];
}

function matchesAllowlist(violation, allowlist) {
  return allowlist.find((entry) => {
    if (entry.from && entry.from !== violation.importerFile) {
      return false;
    }
    if (
      entry.to &&
      entry.to !== violation.specifier &&
      entry.to !== violation.targetFile
    ) {
      return false;
    }
    if (
      entry.targetPackage &&
      entry.targetPackage !== violation.targetPackage
    ) {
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
    tool: 'check-deep-imports',
    generatedAt: new Date().toISOString(),
    keys: [...new Set(keys)].sort((left, right) => left.localeCompare(right)),
  });
}

function main() {
  const workspaceMaps = buildWorkspaceMaps();
  const sourceFiles = collectSourceFiles(workspaceMaps.packages);
  const allowlist = loadAllowlist(allowlistFile);
  const baseline = loadBaseline(baselineFile);
  const violations = [];
  const byImporterPackage = new Map();
  const byTargetPackage = new Map();
  const byKind = new Map();

  for (const file of sourceFiles) {
    const importerPackage = findOwningPackage(
      file,
      workspaceMaps.packageDirsByLength,
    );
    if (!importerPackage) {
      continue;
    }

    const imports = parseImports(fs.readFileSync(file, 'utf8'));
    for (const entry of imports) {
      const classified = classifyDeepImport(
        file,
        importerPackage,
        entry.specifier,
        workspaceMaps,
      );
      if (!classified) {
        continue;
      }

      const violation = {
        key: classified.key,
        importerFile: normalizePath(path.relative(repoRoot, file)),
        importerPackage: importerPackage.name,
        specifier: entry.specifier,
        targetPackage: classified.targetPackage,
        targetFile: classified.targetFile,
        kind: classified.kind,
        isTypeOnly: entry.isTypeOnly,
        importKind: entry.kind,
        status: 'new',
        allowlistReason: '',
      };

      const allowlistMatch = matchesAllowlist(violation, allowlist);
      if (allowlistMatch) {
        violation.status = 'allowlisted';
        violation.allowlistReason = allowlistMatch.reason || '';
      } else if (baseline.has(violation.key)) {
        violation.status = 'baseline';
      }

      incrementBucket(byImporterPackage, violation.importerPackage);
      incrementBucket(byTargetPackage, violation.targetPackage);
      incrementBucket(byKind, violation.kind);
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
    tool: 'check-deep-imports',
    generatedAt: new Date().toISOString(),
    mode: updateBaseline ? 'update-baseline' : 'check',
    summary: {
      filesScanned: sourceFiles.length,
      totalViolations: violations.length,
      newViolations: newViolations.length,
      baselineViolations: baselineViolations.length,
      allowlistedViolations: allowlistedViolations.length,
      byImporterPackage: toSortedObject(byImporterPackage),
      byTargetPackage: toSortedObject(byTargetPackage),
      byKind: toSortedObject(byKind),
    },
    violations: violations.sort((left, right) =>
      left.key.localeCompare(right.key),
    ),
  };

  writeJson(reportFile, report);

  console.log('# Deep Import Check');
  console.log(`Files scanned: ${report.summary.filesScanned}`);
  console.log(`Violations: ${report.summary.totalViolations}`);
  console.log(`New: ${report.summary.newViolations}`);
  console.log(`Baseline: ${report.summary.baselineViolations}`);
  console.log(`Allowlisted: ${report.summary.allowlistedViolations}`);
  console.log(`Report: ${reportFile}`);
  if (updateBaseline) {
    console.log(`Baseline updated: ${baselineFile}`);
    process.exit(0);
  }

  const nonAllowlistedCount = newViolations.length + baselineViolations.length;
  if (strictMode && nonAllowlistedCount > 0) {
    console.error(
      `FAIL: ${nonAllowlistedCount} non-allowlisted deep import violation(s) detected.`,
    );
    process.exit(1);
  }

  if (newViolations.length > 0) {
    console.error(
      `FAIL: ${newViolations.length} new deep import violation(s) detected.`,
    );
    process.exit(1);
  }

  console.log('PASS: no new deep import violations detected.');
}

main();
