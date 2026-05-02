/**
 * @license
 * Copyright 2026 Google LLC
 * SPDX-License-Identifier: Apache-2.0
 */

import fs from 'node:fs';
import path from 'node:path';
import type { PartUnion } from '@google/genai';
import mime from 'mime/lite';
import type { FileSystemService } from '../services/fileSystemService.js';
import { ToolErrorType } from '../tools/tool-error.js';
import {
  DEFAULT_MAX_LINES_TEXT_FILE,
  MAX_LINE_LENGTH_TEXT_FILE,
  MAX_FILE_SIZE_MB,
} from './constants.js';
import { detectFileType } from './fileType.js';
import { readFileWithEncoding } from './fileReader.js';

export interface ProcessedFileReadResult {
  llmContent: PartUnion; // string for text, Part for image/pdf/unreadable binary
  returnDisplay: string;
  error?: string; // Optional error message for the LLM if file processing failed
  errorType?: ToolErrorType; // Structured error type
  isTruncated?: boolean; // For text files, indicates if content was truncated
  originalLineCount?: number; // For text files
  linesShown?: [number, number]; // For text files [startLine, endLine] (1-based for display)
}

function buildTextFileReadResult(
  content: string,
  relativePathForDisplay: string,
  startLine?: number,
  endLine?: number,
): ProcessedFileReadResult {
  const lines = content.split(/\r?\n/);
  const originalLineCount = lines.length;

  let sliceStart = 0;
  let sliceEnd = originalLineCount;

  if (startLine !== undefined || endLine !== undefined) {
    sliceStart = startLine ? startLine - 1 : 0;
    sliceEnd = endLine
      ? Math.min(endLine, originalLineCount)
      : Math.min(sliceStart + DEFAULT_MAX_LINES_TEXT_FILE, originalLineCount);
  } else {
    sliceEnd = Math.min(DEFAULT_MAX_LINES_TEXT_FILE, originalLineCount);
  }

  // Ensure selectedLines doesn't try to slice beyond array bounds
  const actualStart = Math.min(sliceStart, originalLineCount);
  const selectedLines = lines.slice(actualStart, sliceEnd);

  let linesWereTruncatedInLength = false;
  const formattedLines = selectedLines.map((line) => {
    if (line.length > MAX_LINE_LENGTH_TEXT_FILE) {
      linesWereTruncatedInLength = true;
      return line.substring(0, MAX_LINE_LENGTH_TEXT_FILE) + '... [truncated]';
    }
    return line;
  });

  const isTruncated =
    actualStart > 0 ||
    sliceEnd < originalLineCount ||
    linesWereTruncatedInLength;
  const llmContent = formattedLines.join('\n');

  // By default, return nothing to streamline the common case of a successful read_file.
  let returnDisplay = '';
  if (actualStart > 0 || sliceEnd < originalLineCount) {
    returnDisplay = `Read lines ${
      actualStart + 1
    }-${sliceEnd} of ${originalLineCount} from ${relativePathForDisplay}`;
    if (linesWereTruncatedInLength) {
      returnDisplay += ' (some lines were shortened)';
    }
  } else if (linesWereTruncatedInLength) {
    returnDisplay = `Read all ${originalLineCount} lines from ${relativePathForDisplay} (some lines were shortened)`;
  }

  return {
    llmContent,
    returnDisplay,
    isTruncated,
    originalLineCount,
    linesShown: [actualStart + 1, sliceEnd],
  };
}

/**
 * Reads and processes a single file, handling text, images, and PDFs.
 * @param filePath Absolute path to the file.
 * @param rootDirectory Absolute path to the project root for relative path display.
 * @param _fileSystemService Currently unused in this function; kept for signature stability.
 * @param startLine Optional 1-based line number to start reading from.
 * @param endLine Optional 1-based line number to end reading at (inclusive).
 * @returns ProcessedFileReadResult object.
 */
export async function processSingleFileContent(
  filePath: string,
  rootDirectory: string,
  _fileSystemService: FileSystemService,
  startLine?: number,
  endLine?: number,
): Promise<ProcessedFileReadResult> {
  try {
    if (!fs.existsSync(filePath)) {
      // Sync check is acceptable before async read
      return {
        llmContent:
          'Could not read file because no file was found at the specified path.',
        returnDisplay: 'File not found.',
        error: `File not found: ${filePath}`,
        errorType: ToolErrorType.FILE_NOT_FOUND,
      };
    }
    const stats = await fs.promises.stat(filePath);
    if (stats.isDirectory()) {
      return {
        llmContent:
          'Could not read file because the provided path is a directory, not a file.',
        returnDisplay: 'Path is a directory.',
        error: `Path is a directory, not a file: ${filePath}`,
        errorType: ToolErrorType.TARGET_IS_DIRECTORY,
      };
    }

    const fileSizeInMB = stats.size / (1024 * 1024);
    if (fileSizeInMB > MAX_FILE_SIZE_MB) {
      return {
        llmContent: `File size exceeds the ${MAX_FILE_SIZE_MB}MB limit.`,
        returnDisplay: `File size exceeds the ${MAX_FILE_SIZE_MB}MB limit.`,
        error: `File size exceeds the ${MAX_FILE_SIZE_MB}MB limit: ${filePath} (${fileSizeInMB.toFixed(2)}MB)`,
        errorType: ToolErrorType.FILE_TOO_LARGE,
      };
    }

    const fileType = await detectFileType(filePath);
    const relativePathForDisplay = path
      .relative(rootDirectory, filePath)
      .replace(/\\/g, '/');

    switch (fileType) {
      case 'binary': {
        return {
          llmContent: `Cannot display content of binary file: ${relativePathForDisplay}`,
          returnDisplay: `Skipped binary file: ${relativePathForDisplay}`,
        };
      }
      case 'svg': {
        const SVG_MAX_SIZE_BYTES = 1 * 1024 * 1024;
        if (stats.size > SVG_MAX_SIZE_BYTES) {
          return {
            llmContent: `Cannot display content of SVG file larger than 1MB: ${relativePathForDisplay}`,
            returnDisplay: `Skipped large SVG file (>1MB): ${relativePathForDisplay}`,
          };
        }
        const content = await readFileWithEncoding(filePath);
        return {
          llmContent: content,
          returnDisplay: `Read SVG as text: ${relativePathForDisplay}`,
        };
      }
      case 'text': {
        // Use BOM-aware reader to avoid leaving a BOM character in content and to support UTF-16/32 transparently
        const content = await readFileWithEncoding(filePath);
        return buildTextFileReadResult(
          content,
          relativePathForDisplay,
          startLine,
          endLine,
        );
      }
      case 'image':
      case 'pdf':
      case 'audio':
      case 'video': {
        const contentBuffer = await fs.promises.readFile(filePath);
        const base64Data = contentBuffer.toString('base64');
        return {
          llmContent: {
            inlineData: {
              data: base64Data,
              mimeType: mime.getType(filePath) || 'application/octet-stream',
            },
          },
          returnDisplay: `Read ${fileType} file: ${relativePathForDisplay}`,
        };
      }
      default: {
        // Should not happen with current detectFileType logic
        const exhaustiveCheck: never = fileType;
        return {
          llmContent: `Unhandled file type: ${exhaustiveCheck}`,
          returnDisplay: `Skipped unhandled file type: ${relativePathForDisplay}`,
          error: `Unhandled file type for ${filePath}`,
        };
      }
    }
  } catch (error) {
    const errorMessage = error instanceof Error ? error.message : String(error);
    const displayPath = path
      .relative(rootDirectory, filePath)
      .replace(/\\/g, '/');
    return {
      llmContent: `Error reading file ${displayPath}: ${errorMessage}`,
      returnDisplay: `Error reading file ${displayPath}: ${errorMessage}`,
      error: `Error reading file ${filePath}: ${errorMessage}`,
      errorType: ToolErrorType.READ_CONTENT_FAILURE,
    };
  }
}
