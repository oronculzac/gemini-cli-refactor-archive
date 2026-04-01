/**
 * @license
 * Copyright 2026 Google LLC
 * SPDX-License-Identifier: Apache-2.0
 *
 * @license
 */

import fs from 'node:fs';
import path from 'node:path';

const filePath = process.argv[2];

if (!filePath) {
  console.error(
    'Usage: node scripts/autoresearch/eval/append-results.js <results.tsv>',
  );
  process.exit(1);
}

const abs = path.resolve(process.cwd(), filePath);
if (!fs.existsSync(abs)) {
  console.error(`Results file not found: ${abs}`);
  process.exit(1);
}

const raw = fs.readFileSync(abs, 'utf8');
const [headerLine] = raw.split(/\r?\n/);
if (!headerLine || !headerLine.includes('\t')) {
  console.error('First line must be a TSV header row.');
  process.exit(1);
}

const headers = headerLine.split('\t');
const row = headers.map((header) => {
  const envName = header.replace(/[^A-Za-z0-9]+/g, '_').toUpperCase();
  const value = process.env[envName] ?? '';
  return String(value)
    .replace(/[\t\r\n]+/g, ' ')
    .trim();
});

fs.appendFileSync(abs, `${row.join('\t')}\n`, 'utf8');
console.log(`Appended row to ${abs}`);
