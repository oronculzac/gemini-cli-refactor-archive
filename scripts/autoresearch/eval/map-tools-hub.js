#!/usr/bin/env node

/**
 * @license
 * Copyright 2026 Google LLC
 * SPDX-License-Identifier: Apache-2.0
 */

import fs from 'node:fs';
import path from 'node:path';

const repoRoot = process.cwd();
const coreSrcRoot = path.join(repoRoot, 'packages', 'core', 'src');
const toolsHubPath = path.join(coreSrcRoot, 'tools', 'tools.ts');

const exportKinds = ['class', 'function', 'interface', 'type', 'const', 'enum'];

function walkTsFiles(dir) {
  const entries = fs.readdirSync(dir, { withFileTypes: true });
  const files = [];

  for (const entry of entries) {
    const fullPath = path.join(dir, entry.name);
    if (entry.isDirectory()) {
      files.push(...walkTsFiles(fullPath));
      continue;
    }
    if (entry.isFile() && /\.(ts|tsx|mts|cts)$/.test(entry.name)) {
      files.push(fullPath);
    }
  }

  return files;
}

function normalizePath(filePath) {
  return path.relative(repoRoot, filePath).replaceAll(path.sep, '/');
}

function parseNamedClause(clause) {
  return clause
    .split(',')
    .map((part) => part.trim())
    .filter(Boolean)
    .map((part) => {
      const aliasParts = part.split(/\s+as\s+/i).map((v) => v.trim());
      return aliasParts[0].replace(/^type\s+/, '').trim();
    });
}

function parseImports(content) {
  const importRegex =
    /import\s+(type\s+)?(?:(?:\{([^}]+)\})|([A-Za-z_$][\w$]*))(?:\s*,\s*\{([^}]+)\})?\s+from\s+['"]([^'"]+)['"]/g;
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
      isTypeOnly: Boolean(isTypeOnly),
      names,
      source,
    });
  }

  return imports;
}

function resolveImport(fromFile, specifier) {
  if (!specifier.startsWith('.')) {
    return null;
  }

  const resolvedSpecifier = specifier.replace(/\.(js|mjs|cjs)$/, '');
  const base = path.resolve(path.dirname(fromFile), resolvedSpecifier);
  const candidates = [
    base,
    `${base}.ts`,
    `${base}.tsx`,
    `${base}.mts`,
    `${base}.cts`,
    path.join(base, 'index.ts'),
  ];

  for (const candidate of candidates) {
    if (fs.existsSync(candidate) && fs.statSync(candidate).isFile()) {
      return candidate;
    }
  }

  return null;
}

function parseExports(content) {
  const exported = new Set();

  for (const kind of exportKinds) {
    const regex = new RegExp(`export\\s+${kind}\\s+([A-Za-z_$][\\w$]*)`, 'g');
    let match;
    while ((match = regex.exec(content)) !== null) {
      exported.add(match[1]);
    }
  }

  const reExportRegex = /export\s+(?:type\s+)?\{([^}]+)\}/g;
  let reExportMatch;
  while ((reExportMatch = reExportRegex.exec(content)) !== null) {
    for (const name of parseNamedClause(reExportMatch[1])) {
      exported.add(name);
    }
  }

  return [...exported].sort();
}

const toolsHubContent = fs.readFileSync(toolsHubPath, 'utf8');
const exportedNames = parseExports(toolsHubContent);
const allFiles = walkTsFiles(coreSrcRoot);

const directImports = [];
const byExport = new Map(
  exportedNames.map((name) => [name, { value: 0, typeOnly: 0, files: [] }]),
);

for (const file of allFiles) {
  if (file === toolsHubPath) {
    continue;
  }

  const content = fs.readFileSync(file, 'utf8');
  const imports = parseImports(content);

  for (const entry of imports) {
    const resolved = resolveImport(file, entry.source);
    if (resolved !== toolsHubPath) {
      continue;
    }

    const relativeFile = normalizePath(file);
    directImports.push({
      file: relativeFile,
      isTypeOnly: entry.isTypeOnly,
      names: entry.names,
    });

    for (const name of entry.names) {
      if (!byExport.has(name)) {
        continue;
      }
      const bucket = byExport.get(name);
      if (entry.isTypeOnly) {
        bucket.typeOnly += 1;
      } else {
        bucket.value += 1;
      }
      bucket.files.push(relativeFile);
    }
  }
}

console.log('# Tools Hub Import Map');
console.log('');
console.log(`Hub: \`${normalizePath(toolsHubPath)}\``);
console.log(`Export count: ${exportedNames.length}`);
console.log(`Direct importing files: ${directImports.length}`);
console.log('');

console.log('## Direct Importers');
console.log('');
for (const entry of directImports.sort((a, b) =>
  a.file.localeCompare(b.file),
)) {
  const kind = entry.isTypeOnly ? 'type' : 'value';
  const names = entry.names.length ? entry.names.join(', ') : '(default only)';
  console.log(`- [${kind}] ${entry.file}: ${names}`);
}
console.log('');

console.log('## Exports With Direct Consumers');
console.log('');
for (const name of exportedNames) {
  const bucket = byExport.get(name);
  if (!bucket || bucket.value + bucket.typeOnly === 0) {
    continue;
  }
  console.log(
    `- ${name}: value=${bucket.value}, type=${bucket.typeOnly}, files=${bucket.files.length}`,
  );
}
