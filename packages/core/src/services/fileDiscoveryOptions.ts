/**
 * @license
 * Copyright 2025 Google LLC
 * SPDX-License-Identifier: Apache-2.0
 */

export interface FilterFilesOptions {
  respectGitIgnore?: boolean;
  respectGeminiIgnore?: boolean;
  customIgnoreFilePaths?: string[];
}

export function createDefaultFilterFilesOptions(): FilterFilesOptions {
  return {
    respectGitIgnore: true,
    respectGeminiIgnore: true,
    customIgnoreFilePaths: [],
  };
}

export function mergeFilterFilesOptions(
  defaultOptions: FilterFilesOptions,
  options?: FilterFilesOptions,
): FilterFilesOptions {
  if (!options) {
    return defaultOptions;
  }

  const merged = { ...defaultOptions };
  if (options.respectGitIgnore !== undefined) {
    merged.respectGitIgnore = options.respectGitIgnore;
  }
  if (options.respectGeminiIgnore !== undefined) {
    merged.respectGeminiIgnore = options.respectGeminiIgnore;
  }
  if (options.customIgnoreFilePaths) {
    merged.customIgnoreFilePaths = options.customIgnoreFilePaths;
  }

  return merged;
}

export function shouldUseCombinedIgnoreFilter(
  respectGitIgnore: boolean | undefined,
  respectGeminiIgnore: boolean | undefined,
  hasCombinedIgnoreFilter: boolean,
): boolean {
  return Boolean(
    respectGitIgnore && respectGeminiIgnore && hasCombinedIgnoreFilter,
  );
}
