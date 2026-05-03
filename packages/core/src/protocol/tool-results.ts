/**
 * @license
 * Copyright 2026 Google LLC
 * SPDX-License-Identifier: Apache-2.0
 */

import type { PartListUnion } from '@google/genai';
import type { ToolErrorType } from '../tools/tool-error.js';
import type { AnsiOutput } from '../utils/terminalSerializer.js';
import type { SubagentProgress } from '../agents/activity-types.js';

export interface TodoList {
  todos: Todo[];
}

export type ToolLiveOutput = string | AnsiOutput | SubagentProgress;

export interface StructuredToolResult {
  summary: string;
}

export function isStructuredToolResult(
  obj: unknown,
): obj is StructuredToolResult {
  return (
    typeof obj === 'object' &&
    obj !== null &&
    'summary' in obj &&
    typeof obj.summary === 'string'
  );
}

export const hasSummary = (res: unknown): res is { summary: string } =>
  isStructuredToolResult(res);

/**
 * Result object for a single grep match.
 */
export interface GrepMatch {
  filePath: string;
  absolutePath: string;
  lineNumber: number;
  line: string;
  isContext?: boolean;
}

export interface GrepResult extends StructuredToolResult {
  matches: GrepMatch[];
  payload?: string;
}

export interface ListDirectoryResult extends StructuredToolResult {
  files: string[];
  payload?: string;
}

export interface ReadManyFilesResult extends StructuredToolResult {
  files: string[];
  skipped?: Array<{ path: string; reason: string }>;
  include?: string[];
  excludes?: string[];
  targetDir?: string;
  payload?: string;
}

export const isGrepResult = (res: unknown): res is GrepResult =>
  isStructuredToolResult(res) && 'matches' in res && Array.isArray(res.matches);

export const isListResult = (
  res: unknown,
): res is ListDirectoryResult | ReadManyFilesResult =>
  isStructuredToolResult(res) && 'files' in res && Array.isArray(res.files);

export const isReadManyFilesResult = (
  res: unknown,
): res is ReadManyFilesResult => isListResult(res) && 'include' in res;

export type ToolResultDisplay =
  | string
  | FileDiff
  | AnsiOutput
  | TodoList
  | SubagentProgress
  | GrepResult
  | ListDirectoryResult
  | ReadManyFilesResult;

export type TodoStatus =
  | 'pending'
  | 'in_progress'
  | 'completed'
  | 'cancelled'
  | 'blocked';

export interface Todo {
  description: string;
  status: TodoStatus;
}

export interface FileDiff {
  fileDiff: string;
  fileName: string;
  filePath: string;
  originalContent: string | null;
  newContent: string;
  diffStat?: DiffStat;
  isNewFile?: boolean;
}

export const isFileDiff = (res: unknown): res is FileDiff =>
  typeof res === 'object' &&
  res !== null &&
  'fileDiff' in res &&
  'fileName' in res &&
  'filePath' in res;

export interface DiffStat {
  model_added_lines: number;
  model_removed_lines: number;
  model_added_chars: number;
  model_removed_chars: number;
  user_added_lines: number;
  user_removed_lines: number;
  user_added_chars: number;
  user_removed_chars: number;
}

export interface ToolResult {
  /**
   * Content meant to be included in LLM history.
   * This should represent the factual outcome of the tool execution.
   */
  llmContent: PartListUnion;

  /**
   * Markdown string for user display.
   * This provides a user-friendly summary or visualization of the result.
   * NOTE: This might also be considered UI-specific and could potentially be
   * removed or modified in a further refactor if the server becomes purely API-driven.
   * For now, we keep it as the core logic in ReadFileTool currently produces it.
   */
  returnDisplay: ToolResultDisplay;

  /**
   * If this property is present, the tool call is considered a failure.
   */
  error?: {
    message: string; // raw error message
    type?: ToolErrorType; // An optional machine-readable error type (e.g., 'FILE_NOT_FOUND').
  };

  /**
   * Optional data payload for passing structured information back to the caller.
   */
  data?: Record<string, unknown>;

  /**
   * Optional request to execute another tool immediately after this one.
   * The result of this tail call will replace the original tool's response.
   */
  tailToolCallRequest?: {
    name: string;
    args: Record<string, unknown>;
  };
}
