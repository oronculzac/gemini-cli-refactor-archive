/**
 * @license
 * Copyright 2026 Google LLC
 * SPDX-License-Identifier: Apache-2.0
 */

export function formatIgnoreRelativePath(
  relativePath: string,
  isDirectory: boolean,
): string {
  const normalizedPath = relativePath.replace(/\\/g, '/');

  if (normalizedPath === '') {
    return isDirectory ? '/' : '';
  }

  const pathWithDirectorySuffix = addDirectorySuffix(
    normalizedPath,
    isDirectory,
  );
  return stripNonRootLeadingSlash(pathWithDirectorySuffix);
}

function addDirectorySuffix(pathValue: string, isDirectory: boolean): string {
  return isDirectory && !pathValue.endsWith('/') ? `${pathValue}/` : pathValue;
}

function stripNonRootLeadingSlash(pathValue: string): string {
  return pathValue.startsWith('/') && pathValue !== '/'
    ? pathValue.substring(1)
    : pathValue;
}
