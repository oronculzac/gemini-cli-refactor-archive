/**
 * @license
 * Copyright 2026 Google LLC
 * SPDX-License-Identifier: Apache-2.0
 */

import fs from 'node:fs';
import path from 'node:path';

const checkPaths = process.argv.slice(2);

if (checkPaths.length === 0 || typeof process.getuid !== 'function') {
  process.exit(0);
}

const cwd = process.cwd();
const expectedUid = fs.statSync(cwd).uid;
const username =
  process.env.SUDO_USER ||
  process.env.USER ||
  process.env.LOGNAME ||
  `uid ${String(expectedUid)}`;
const mismatches = [];

for (const relativePath of checkPaths) {
  const absolutePath = path.resolve(cwd, relativePath);
  collectOwnershipMismatches(absolutePath, relativePath, mismatches);
}

if (mismatches.length === 0) {
  process.exit(0);
}

const reportedPaths = mismatches.slice(0, 10);
const remainingCount = mismatches.length - reportedPaths.length;

console.error(
  'Generated build artifacts are not owned by the workspace user. ' +
    'Repair ownership before rebuilding.',
);
console.error('');
console.error(`Current user: ${username}`);
console.error('Mismatched paths:');
for (const mismatch of reportedPaths) {
  console.error(`- ${mismatch}`);
}
if (remainingCount > 0) {
  console.error(`- ...and ${remainingCount} more`);
}
console.error('');
console.error('Suggested repair:');
for (const relativePath of checkPaths) {
  console.error(`sudo chown -R ${username}:${username} ${relativePath}`);
}
process.exit(1);

function collectOwnershipMismatches(absolutePath, relativePath, mismatches) {
  if (!fs.existsSync(absolutePath)) {
    return;
  }

  const stats = fs.lstatSync(absolutePath);
  if (stats.uid !== expectedUid) {
    mismatches.push(relativePath);
    return;
  }

  if (!stats.isDirectory()) {
    return;
  }

  for (const entry of fs.readdirSync(absolutePath, { withFileTypes: true })) {
    const childAbsolutePath = path.join(absolutePath, entry.name);
    const childRelativePath = path.join(relativePath, entry.name);
    collectOwnershipMismatches(
      childAbsolutePath,
      childRelativePath,
      mismatches,
    );
  }
}
