/**
 * @license
 * Copyright 2026 Google LLC
 * SPDX-License-Identifier: Apache-2.0
 */

export interface TerminalCleanupLifecycleInput {
  readonly backgroundTaskIds: Iterable<number>;
  readonly disableMouseEvents: () => void;
  readonly killBackgroundTask: (pid: number) => Promise<void> | void;
  readonly disconnectIde: () => Promise<void>;
  readonly fireSessionEndEvent: () => Promise<void> | void;
}

export interface TerminalEditorReturnLifecycleInput {
  readonly shouldReenterAlternateScreen: boolean;
  readonly enterAlternateScreen: () => void;
  readonly enableMouseEvents: () => void;
  readonly disableLineWrapping: () => void;
  readonly enableSupportedModes: () => void;
  readonly refreshTerminalState: () => void;
}

export async function runTerminalCleanupLifecycle({
  backgroundTaskIds,
  disableMouseEvents,
  killBackgroundTask,
  disconnectIde,
  fireSessionEndEvent,
}: TerminalCleanupLifecycleInput): Promise<void> {
  disableMouseEvents();

  await Promise.all(
    Array.from(backgroundTaskIds).map((pid) => killBackgroundTask(pid)),
  );

  await disconnectIde();
  await fireSessionEndEvent();
}

export function runTerminalEditorReturnLifecycle(
  input: TerminalEditorReturnLifecycleInput,
): void {
  const {
    shouldReenterAlternateScreen,
    enterAlternateScreen,
    enableMouseEvents,
    disableLineWrapping,
    enableSupportedModes,
    refreshTerminalState,
  } = input;

  if (shouldReenterAlternateScreen) {
    // The editor may have exited alternate buffer mode so we need to
    // enter it again to be safe.
    enterAlternateScreen();
    enableMouseEvents();
    disableLineWrapping();
  }

  enableSupportedModes();
  refreshTerminalState();
}
