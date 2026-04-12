#!/usr/bin/env node
/**
 * @license
 * Copyright 2026 Google LLC
 * SPDX-License-Identifier: Apache-2.0
 */
/* global process */

/**
 * Shared draft autoresearch helpers.
 *
 * This module intentionally lives outside scripts/autoresearch/** because the
 * current repo workflow treats that surface as read-only.
 */

import fs from 'node:fs';
import path from 'node:path';

export const repoRoot = process.cwd();
export const SOURCE_FILE_REGEX = /\.(ts|tsx|js|jsx|mts|cts)$/;

export function readJson(filePath, fallback = null) {
  if (!filePath || !fs.existsSync(filePath)) {
    return fallback;
  }

  try {
    return JSON.parse(fs.readFileSync(filePath, 'utf8'));
  } catch (error) {
    throw new Error(`Failed to parse JSON at ${filePath}: ${error.message}`);
  }
}

export function ensureParentDir(filePath) {
  fs.mkdirSync(path.dirname(filePath), { recursive: true });
}

export function writeJson(filePath, data) {
  ensureParentDir(filePath);
  fs.writeFileSync(filePath, `${JSON.stringify(data, null, 2)}\n`, 'utf8');
}

export function normalizePath(value) {
  return value.replaceAll(path.sep, '/').replace(/^\.\//, '');
}

export function listWorkspacePackageDirs() {
  const packageJson = readJson(path.join(repoRoot, 'package.json')) || {};
  const workspacePatterns = Array.isArray(packageJson.workspaces)
    ? packageJson.workspaces
    : Array.isArray(packageJson.workspaces?.packages)
      ? packageJson.workspaces.packages
      : ['packages/*'];

  const dirs = [];
  for (const pattern of workspacePatterns) {
    if (pattern.endsWith('/*')) {
      const baseDir = path.resolve(repoRoot, pattern.slice(0, -2));
      if (!fs.existsSync(baseDir)) {
        continue;
      }
      for (const entry of fs.readdirSync(baseDir, { withFileTypes: true })) {
        if (!entry.isDirectory()) {
          continue;
        }
        const candidate = path.join(baseDir, entry.name);
        if (fs.existsSync(path.join(candidate, 'package.json'))) {
          dirs.push(candidate);
        }
      }
      continue;
    }

    const candidate = path.resolve(repoRoot, pattern);
    if (fs.existsSync(path.join(candidate, 'package.json'))) {
      dirs.push(candidate);
    }
  }

  return [...new Set(dirs)].sort((left, right) => left.localeCompare(right));
}

export function buildWorkspaceMaps() {
  const packageDirs = listWorkspacePackageDirs();
  const packages = [];

  for (const dir of packageDirs) {
    const pkg = readJson(path.join(dir, 'package.json'));
    if (!pkg?.name) {
      continue;
    }
    packages.push({
      name: pkg.name,
      dir,
      relativeDir: normalizePath(path.relative(repoRoot, dir)),
    });
  }

  const packageNameToDir = new Map(packages.map((pkg) => [pkg.name, pkg.dir]));
  const packageDirsByLength = [...packages].sort(
    (left, right) => right.dir.length - left.dir.length,
  );

  return {
    packages,
    packageNameToDir,
    packageDirsByLength,
  };
}

export function walkFiles(dir) {
  if (!fs.existsSync(dir)) {
    return [];
  }

  const files = [];
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    if (
      entry.name === 'dist' ||
      entry.name === 'node_modules' ||
      entry.name === '.git' ||
      entry.name === 'coverage'
    ) {
      continue;
    }
    const fullPath = path.join(dir, entry.name);
    if (entry.isDirectory()) {
      files.push(...walkFiles(fullPath));
      continue;
    }
    if (
      entry.isFile() &&
      SOURCE_FILE_REGEX.test(entry.name) &&
      !entry.name.endsWith('.d.ts')
    ) {
      files.push(fullPath);
    }
  }
  return files;
}

export function collectSourceFiles(packages) {
  return packages
    .flatMap((pkg) => walkFiles(pkg.dir))
    .sort((left, right) => left.localeCompare(right));
}

export function parseNamedClause(clause) {
  return clause
    .split(',')
    .map((part) => part.trim())
    .filter(Boolean)
    .map((part) => {
      const aliasParts = part.split(/\s+as\s+/i).map((value) => value.trim());
      return aliasParts[0].replace(/^type\s+/, '').trim();
    });
}

export function parseImports(content) {
  const importRegex =
    /import\s+(type\s+)?(?:(?:\{([^}]+)\})|([A-Za-z_$][\w$]*))(?:\s*,\s*\{([^}]+)\})?\s+from\s+['"]([^'"]+)['"]/g;
  const exportRegex =
    /export\s+(?:type\s+)?\{([^}]+)\}\s+from\s+['"]([^'"]+)['"]/g;
  const imports = [];

  let match;
  while ((match = importRegex.exec(content)) !== null) {
    const [
      ,
      isTypeOnly,
      namedClause,
      defaultImport,
      trailingNamedClause,
      source,
    ] = match;
    const names = [];

    if (defaultImport) {
      names.push(defaultImport.trim());
    }
    if (namedClause) {
      names.push(...parseNamedClause(namedClause));
    }
    if (trailingNamedClause) {
      names.push(...parseNamedClause(trailingNamedClause));
    }

    imports.push({
      specifier: source,
      isTypeOnly: Boolean(isTypeOnly),
      names,
      kind: 'import',
    });
  }

  while ((match = exportRegex.exec(content)) !== null) {
    const [, clause, source] = match;
    imports.push({
      specifier: source,
      isTypeOnly: /^type\s/.test(clause.trim()),
      names: parseNamedClause(clause),
      kind: 're-export',
    });
  }

  return imports;
}

export function resolveCandidateFile(basePath) {
  const stripped = basePath.replace(/\.(js|mjs|cjs)$/, '');
  const candidates = [
    stripped,
    `${stripped}.ts`,
    `${stripped}.tsx`,
    `${stripped}.js`,
    `${stripped}.jsx`,
    `${stripped}.mts`,
    `${stripped}.cts`,
    path.join(stripped, 'index.ts'),
    path.join(stripped, 'index.tsx'),
    path.join(stripped, 'index.js'),
  ];

  return (
    candidates.find(
      (candidate) =>
        fs.existsSync(candidate) && fs.statSync(candidate).isFile(),
    ) || null
  );
}

export function resolveRelativeImport(fromFile, specifier) {
  if (!specifier.startsWith('.')) {
    return null;
  }
  return resolveCandidateFile(path.resolve(path.dirname(fromFile), specifier));
}

export function resolveInternalSpecifier(
  importerFile,
  specifier,
  workspaceMaps,
) {
  if (specifier.startsWith('.')) {
    return resolveRelativeImport(importerFile, specifier);
  }

  const sortedPackageNames = [...workspaceMaps.packageNameToDir.keys()].sort(
    (left, right) => right.length - left.length,
  );

  for (const packageName of sortedPackageNames) {
    if (
      !specifier.startsWith(`${packageName}/src/`) &&
      !specifier.startsWith(`${packageName}/dist/`)
    ) {
      continue;
    }
    const packageDir = workspaceMaps.packageNameToDir.get(packageName);
    const remainder = specifier.slice(`${packageName}/`.length);
    return resolveCandidateFile(path.join(packageDir, remainder));
  }

  return null;
}

export function findOwningPackage(filePath, packageDirsByLength) {
  const normalized = normalizePath(filePath);
  for (const pkg of packageDirsByLength) {
    const prefix = `${normalizePath(pkg.dir)}/`;
    if (normalized.startsWith(prefix)) {
      return pkg;
    }
  }
  return null;
}

export function incrementBucket(map, key) {
  map.set(key, (map.get(key) || 0) + 1);
}

export function toSortedObject(map) {
  return Object.fromEntries(
    [...map.entries()].sort((left, right) => left[0].localeCompare(right[0])),
  );
}

export function safeNumber(value, fallback = 0) {
  return Number.isFinite(value) ? value : fallback;
}

export function countLines(filePath) {
  if (!fs.existsSync(filePath)) {
    return 0;
  }
  return fs.readFileSync(filePath, 'utf8').split(/\r?\n/).length;
}
