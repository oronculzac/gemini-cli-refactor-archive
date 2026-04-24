/**
 * @license
 * Copyright 2025 Google LLC
 * SPDX-License-Identifier: Apache-2.0
 */

import { once } from 'node:events';
import { coreEvents, CoreEvent, type EditorSelectedPayload } from './events.js';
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
import { isEditorAvailableAsync, type EditorType } from './editor-common.js';

export const NO_EDITOR_AVAILABLE_ERROR =
  'No external editor is available. Please run /editor to configure one.';

function requestEditorSelection(
  signal?: AbortSignal,
): Promise<EditorType | undefined> {
  coreEvents.emit(CoreEvent.RequestEditorSelection);

  return (
    once(coreEvents, CoreEvent.EditorSelected, { signal })
      // eslint-disable-next-line @typescript-eslint/no-unsafe-type-assertion
      .then(([payload]) => (payload as EditorSelectedPayload).editor)
      .catch(() => undefined)
  );
}

/**
 * Resolves an editor to use for external editing without blocking the event loop.
 * 1. If a preferred editor is set and available, uses it.
 * 2. If no preferred editor is set (or preferred is unavailable), requests selection from user and waits for it.
 */
export async function resolveEditorAsync(
  preferredEditor: EditorType | undefined,
  signal?: AbortSignal,
): Promise<EditorType | undefined> {
  if (preferredEditor && (await isEditorAvailableAsync(preferredEditor))) {
    return preferredEditor;
  }

  return requestEditorSelection(signal);
}
