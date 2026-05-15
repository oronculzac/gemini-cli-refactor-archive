/**
 * @license
 * Copyright 2025 Google LLC
 * SPDX-License-Identifier: Apache-2.0
 */

export {
  allowEditorTypeInSandbox,
  DEFAULT_GUI_EDITOR,
  EDITOR_DISPLAY_NAMES,
  getEditorDisplayName,
  getEditorCommand,
  hasValidEditorCommand,
  hasValidEditorCommandAsync,
  isEditorAvailable,
  isEditorAvailableAsync,
  isGuiEditor,
  isTerminalEditor,
  type EditorType,
  type GuiEditorType,
  type TerminalEditorType,
} from './editor-common.js';
export { getDiffCommand, openDiff } from './editor-diff.js';
export {
  NO_EDITOR_AVAILABLE_ERROR,
  resolveEditorAsync,
} from './editor-selection.js';
