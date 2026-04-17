/**
 * @license
 * Copyright 2025 Google LLC
 * SPDX-License-Identifier: Apache-2.0
 */

const BYTES_PER_KB = 1024;
const BYTES_PER_MB = BYTES_PER_KB * 1024;
const BYTES_PER_GB = BYTES_PER_MB * 1024;

function formatSize(value: number, decimals: number, unit: 'KB' | 'MB' | 'GB') {
  return `${value.toFixed(decimals)} ${unit}`;
}

export const bytesToMB = (bytes: number): number => bytes / BYTES_PER_MB;

export const formatBytes = (bytes: number): string => {
  if (bytes < BYTES_PER_MB) {
    return formatSize(bytes / BYTES_PER_KB, 1, 'KB');
  }
  if (bytes < BYTES_PER_GB) {
    return formatSize(bytesToMB(bytes), 1, 'MB');
  }

  return formatSize(bytes / BYTES_PER_GB, 2, 'GB');
};
