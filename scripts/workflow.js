/**
 * @license
 * Copyright 2026 Google LLC
 * SPDX-License-Identifier: Apache-2.0
 */

import { spawnSync } from 'node:child_process';
import { readdir, stat } from 'node:fs/promises';
import path from 'node:path';
import process from 'node:process';

export const repoRoot = process.cwd();
export const docsProcessDir = path.join(repoRoot, 'docs', 'process');
export const nodeBinary = process.execPath;

function isFalsePositiveSandboxError(result) {
  return result.error?.code === 'EPERM' && result.status === 0;
}

function createCommandError(command, args, result) {
  const details = [command, ...args].join(' ');
  const message = result.error?.message ?? `Command failed: ${details}`;
  const error = new Error(message);
  error.command = details;
  error.status = result.status;
  error.signal = result.signal;
  error.stdout = result.stdout;
  error.stderr = result.stderr;
  if (result.error?.code) {
    error.code = result.error.code;
  }
  return error;
}

function runCommand(command, args, options = {}) {
  const {
    encoding = 'utf8',
    stdio = ['ignore', 'pipe', 'pipe'],
    cwd = repoRoot,
  } = options;
  const result = spawnSync(command, args, {
    cwd,
    encoding,
    stdio,
  });

  if (result.error && !isFalsePositiveSandboxError(result)) {
    throw createCommandError(command, args, result);
  }

  if (result.status !== 0 || result.signal) {
    throw createCommandError(command, args, result);
  }

  return result.stdout ?? '';
}

export function git(args) {
  return runCommand('git', args).trim();
}

export function gitRaw(args) {
  return runCommand('git', args);
}

export function getArgValue(argv, name) {
  const index = argv.indexOf(name);
  return index >= 0 ? argv[index + 1] : undefined;
}

export function getArgValues(argv, name) {
  const values = [];
  const assignmentPrefix = `${name}=`;
  for (let i = 0; i < argv.length; i += 1) {
    if (argv[i] === name && argv[i + 1]) {
      values.push(argv[i + 1]);
      i += 1;
    } else if (argv[i]?.startsWith(assignmentPrefix)) {
      values.push(argv[i].slice(assignmentPrefix.length));
    }
  }
  return values;
}

export function hasArg(argv, name) {
  return argv.includes(name);
}

export function toAbsoluteLink(label, relativePath) {
  return `[${label}](${path.join(repoRoot, relativePath)})`;
}

export function normalizeRelativePath(relativePath) {
  const absolutePath = path.resolve(repoRoot, relativePath);
  const normalized = path.relative(repoRoot, absolutePath);
  if (
    normalized.startsWith('..') ||
    path.isAbsolute(normalized) ||
    normalized === ''
  ) {
    return undefined;
  }
  return normalized.split(path.sep).join('/');
}

export function normalizeScopePath(relativePath) {
  if (relativePath.trim() === '.') {
    return '.';
  }
  const normalized = normalizeRelativePath(relativePath);
  if (!normalized) {
    throw new Error(
      `Scope "${relativePath}" must stay within the repository root.`,
    );
  }
  return normalized;
}

export function selectLatestHandoffName(handoffs) {
  if (handoffs.length === 0) {
    throw new Error('No SESSION_HANDOFF_*.md file found in docs/process.');
  }

  return [...handoffs].sort((left, right) => {
    const modifiedDelta = right.stats.mtimeMs - left.stats.mtimeMs;
    return modifiedDelta === 0
      ? left.name.localeCompare(right.name)
      : modifiedDelta;
  })[0].name;
}

function escapeRegExp(value) {
  return value.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

export function extractSection(content, heading) {
  const header = `## ${heading}`;
  const headerMatch = new RegExp(
    `(^|\\n)${escapeRegExp(header)}(?:\\n|$)`,
  ).exec(content);
  if (!headerMatch) {
    return '';
  }

  const start = headerMatch.index + headerMatch[1].length;
  const sectionStart = start + header.length;
  const remaining = content.slice(sectionStart);
  const nextHeaderOffset = remaining.search(/\n## /);
  const section =
    nextHeaderOffset >= 0 ? remaining.slice(0, nextHeaderOffset) : remaining;

  return section.trim();
}

export async function findLatestHandoff() {
  const entries = await readdir(docsProcessDir);
  const handoffNames = entries.filter(
    (entry) =>
      entry !== 'SESSION_HANDOFF_TEMPLATE.md' &&
      entry.startsWith('SESSION_HANDOFF_') &&
      entry.toLowerCase().endsWith('.md'),
  );

  const handoffs = await Promise.all(
    handoffNames.map(async (name) => ({
      name,
      stats: await stat(path.join(docsProcessDir, name)),
    })),
  );

  return path.join('docs', 'process', selectLatestHandoffName(handoffs));
}

export function parseDirtyFile(line) {
  const rawPath = line.slice(3).trim();
  const nextPath = rawPath.includes(' -> ')
    ? rawPath.split(' -> ').at(-1)
    : rawPath;

  if (!nextPath) {
    return '';
  }

  if (nextPath.startsWith('"') && nextPath.endsWith('"')) {
    return JSON.parse(nextPath);
  }

  return nextPath;
}

export function getDirtyStatusEntries() {
  const status = gitRaw(['status', '--porcelain=v1', '--untracked-files=all']);
  if (!status.trim()) {
    return [];
  }

  return status
    .split('\n')
    .filter(Boolean)
    .map((line) => ({
      code: line.slice(0, 2),
      path: parseDirtyFile(line).split(path.sep).join('/'),
    }));
}

function parseNameStatusPath(parts) {
  if (parts.length === 0) {
    return '';
  }

  const nextPath = parts.length >= 2 ? parts.at(-1) : parts[0];
  return nextPath ? nextPath.split(path.sep).join('/') : '';
}

export function getStagedStatusEntries() {
  const status = gitRaw([
    'diff',
    '--cached',
    '--name-status',
    '--find-renames',
  ]);
  if (!status.trim()) {
    return [];
  }

  return status
    .split('\n')
    .filter(Boolean)
    .map((line) => {
      const parts = line.split('\t');
      const code = parts[0] ?? '';
      const filePath = parseNameStatusPath(parts.slice(1));
      return {
        code,
        path: filePath,
      };
    })
    .filter((entry) => entry.path);
}

export function runNodeScript(scriptName, args, options = {}) {
  return runCommand(nodeBinary, [path.join('scripts', scriptName), ...args], {
    ...options,
  });
}
