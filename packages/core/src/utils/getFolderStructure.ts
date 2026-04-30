/**
 * @license
 * Copyright 2025 Google LLC
 * SPDX-License-Identifier: Apache-2.0
 */

import * as fs from 'node:fs/promises';
import type { Dirent } from 'node:fs';
import * as path from 'node:path';
import { getErrorMessage, isNodeError } from './errors.js';
import type {
  FileDiscoveryService,
  FilterFilesOptions,
} from '../services/fileDiscoveryService.js';
import {
  DEFAULT_FILE_FILTERING_OPTIONS,
  type FileFilteringOptions,
} from '../config/constants.js';
import { debugLogger } from './debugLogger.js';
import {
  formatFolderStructure,
  type FullFolderInfo,
} from './folderStructureFormatter.js';

const MAX_ITEMS = 200;
const DEFAULT_IGNORED_FOLDERS = new Set([
  'node_modules',
  '.git',
  'dist',
  '__pycache__',
]);

// --- Interfaces ---

/** Options for customizing folder structure retrieval. */
interface FolderStructureOptions {
  /** Maximum number of files and folders combined to display. Defaults to 200. */
  maxItems?: number;
  /** Set of folder names to ignore completely. Case-sensitive. */
  ignoredFolders?: Set<string>;
  /** Optional regex to filter included files by name. */
  fileIncludePattern?: RegExp;
  /** For filtering files. */
  fileService?: FileDiscoveryService;
  /** File filtering ignore options. */
  fileFilteringOptions?: FileFilteringOptions;
}
// Define a type for the merged options where fileIncludePattern remains optional
type MergedFolderStructureOptions = Required<
  Omit<FolderStructureOptions, 'fileIncludePattern' | 'fileService'>
> & {
  fileIncludePattern?: RegExp;
  fileService?: FileDiscoveryService;
  fileFilteringOptions?: FileFilteringOptions;
};

interface SubFolderDecision {
  folderInfo: FullFolderInfo;
  shouldQueue: boolean;
}

// --- Interfaces ---

// --- Helper Functions ---

function createFolderInfo(
  name: string,
  folderPath: string,
  isIgnored = false,
): FullFolderInfo {
  return {
    name,
    path: folderPath,
    files: [],
    subFolders: [],
    totalChildren: 0,
    totalFiles: 0,
    isIgnored,
  };
}

function getSubFolderDecision(
  currentPath: string,
  subFolderName: string,
  options: MergedFolderStructureOptions,
  filterFileOptions: FilterFilesOptions,
): SubFolderDecision {
  const subFolderPath = path.join(currentPath, subFolderName);
  const isIgnored =
    options.fileService?.shouldIgnoreDirectory(
      subFolderPath,
      filterFileOptions,
    ) ?? false;

  if (options.ignoredFolders.has(subFolderName) || isIgnored) {
    return {
      folderInfo: createFolderInfo(subFolderName, subFolderPath, true),
      shouldQueue: false,
    };
  }

  return {
    folderInfo: createFolderInfo(subFolderName, subFolderPath),
    shouldQueue: true,
  };
}

async function readFullStructure(
  rootPath: string,
  options: MergedFolderStructureOptions,
): Promise<FullFolderInfo | null> {
  const rootName = path.basename(rootPath);
  const rootNode = createFolderInfo(rootName, rootPath);

  const queue: Array<{ folderInfo: FullFolderInfo; currentPath: string }> = [
    { folderInfo: rootNode, currentPath: rootPath },
  ];
  let currentItemCount = 0;
  // Count the root node itself as one item if we are not just listing its content

  const processedPaths = new Set<string>(); // To avoid processing same path if symlinks create loops

  while (queue.length > 0) {
    const { folderInfo, currentPath } = queue.shift()!;

    if (processedPaths.has(currentPath)) {
      continue;
    }
    processedPaths.add(currentPath);

    if (currentItemCount >= options.maxItems) {
      // If the root itself caused us to exceed, we can't really show anything.
      // Otherwise, this folder won't be processed further.
      // The parent that queued this would have set its own hasMoreSubfolders flag.
      continue;
    }

    let entries: Dirent[];
    try {
      const rawEntries = await fs.readdir(currentPath, { withFileTypes: true });
      // Sort entries alphabetically by name for consistent processing order
      entries = rawEntries.sort((a, b) => a.name.localeCompare(b.name));
    } catch (error: unknown) {
      if (
        isNodeError(error) &&
        (error.code === 'EACCES' || error.code === 'ENOENT')
      ) {
        debugLogger.warn(
          `Warning: Could not read directory ${currentPath}: ${error.message}`,
        );
        if (currentPath === rootPath && error.code === 'ENOENT') {
          return null; // Root directory itself not found
        }
        // For other EACCES/ENOENT on subdirectories, just skip them.
        continue;
      }
      throw error;
    }

    const filesInCurrentDir: string[] = [];
    const subFoldersInCurrentDir: FullFolderInfo[] = [];
    const filterFileOptions: FilterFilesOptions = {
      respectGitIgnore: options.fileFilteringOptions?.respectGitIgnore,
      respectGeminiIgnore: options.fileFilteringOptions?.respectGeminiIgnore,
    };

    // Process files first in the current directory
    for (const entry of entries) {
      if (entry.isFile()) {
        if (currentItemCount >= options.maxItems) {
          folderInfo.hasMoreFiles = true;
          break;
        }
        const fileName = entry.name;
        const filePath = path.join(currentPath, fileName);
        if (
          options.fileService?.shouldIgnoreFile(filePath, filterFileOptions)
        ) {
          continue;
        }
        if (
          !options.fileIncludePattern ||
          options.fileIncludePattern.test(fileName)
        ) {
          filesInCurrentDir.push(fileName);
          currentItemCount++;
          folderInfo.totalFiles++;
          folderInfo.totalChildren++;
        }
      }
    }
    folderInfo.files = filesInCurrentDir;

    // Then process directories and queue them
    for (const entry of entries) {
      if (entry.isDirectory()) {
        // Check if adding this directory ITSELF would meet or exceed maxItems
        // (currentItemCount refers to items *already* added before this one)
        if (currentItemCount >= options.maxItems) {
          folderInfo.hasMoreSubfolders = true;
          break; // Already at limit, cannot add this folder or any more
        }
        // If adding THIS folder makes us hit the limit exactly, and it might have children,
        // it's better to show '...' for the parent, unless this is the very last item slot.
        // This logic is tricky. Let's try a simpler: if we can't add this item, mark and break.

        const { folderInfo: subFolderNode, shouldQueue } = getSubFolderDecision(
          currentPath,
          entry.name,
          options,
          filterFileOptions,
        );
        subFoldersInCurrentDir.push(subFolderNode);
        currentItemCount++;
        folderInfo.totalChildren++; // Counts towards parent's children

        if (shouldQueue) {
          // Add to queue for processing its children later
          queue.push({
            folderInfo: subFolderNode,
            currentPath: subFolderNode.path,
          });
        }
      }
    }
    folderInfo.subFolders = subFoldersInCurrentDir;
  }

  return rootNode;
}

// --- Main Exported Function ---

/**
 * Generates a string representation of a directory's structure,
 * limiting the number of items displayed. Ignored folders are shown
 * followed by '...' instead of their contents.
 *
 * @param directory The absolute or relative path to the directory.
 * @param options Optional configuration settings.
 * @returns A promise resolving to the formatted folder structure string.
 */
export async function getFolderStructure(
  directory: string,
  options?: FolderStructureOptions,
): Promise<string> {
  const resolvedPath = path.resolve(directory);
  const mergedOptions: MergedFolderStructureOptions = {
    maxItems: options?.maxItems ?? MAX_ITEMS,
    ignoredFolders: options?.ignoredFolders ?? DEFAULT_IGNORED_FOLDERS,
    fileIncludePattern: options?.fileIncludePattern,
    fileService: options?.fileService,
    fileFilteringOptions:
      options?.fileFilteringOptions ?? DEFAULT_FILE_FILTERING_OPTIONS,
  };

  try {
    // 1. Read the structure using BFS, respecting maxItems
    const structureRoot = await readFullStructure(resolvedPath, mergedOptions);

    if (!structureRoot) {
      return `Error: Could not read directory "${resolvedPath}". Check path and permissions.`;
    }

    return formatFolderStructure(
      structureRoot,
      resolvedPath,
      mergedOptions.maxItems,
    );
  } catch (error: unknown) {
    debugLogger.warn(
      `Error getting folder structure for ${resolvedPath}:`,
      error,
    );
    return `Error processing directory "${resolvedPath}": ${getErrorMessage(error)}`;
  }
}
