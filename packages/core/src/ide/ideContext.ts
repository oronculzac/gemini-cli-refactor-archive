/**
 * @license
 * Copyright 2025 Google LLC
 * SPDX-License-Identifier: Apache-2.0
 */

import {
  IDE_MAX_OPEN_FILES,
  IDE_MAX_SELECTED_TEXT_LENGTH,
} from './constants.js';
import type { IdeContext } from './types.js';

type IdeContextSubscriber = (ideContext?: IdeContext) => void;
type WorkspaceOpenFiles = NonNullable<
  NonNullable<IdeContext['workspaceState']>['openFiles']
>;

function clearInactiveFileState(file: WorkspaceOpenFiles[number]): void {
  file.isActive = false;
  file.cursor = undefined;
  file.selectedText = undefined;
}

function truncateSelectedText(selectedText: string): string {
  if (selectedText.length <= IDE_MAX_SELECTED_TEXT_LENGTH) {
    return selectedText;
  }

  return (
    selectedText.substring(0, IDE_MAX_SELECTED_TEXT_LENGTH) + '... [TRUNCATED]'
  );
}

function normalizeOpenFiles(openFiles: WorkspaceOpenFiles): WorkspaceOpenFiles {
  // Sort by timestamp descending (newest first)
  openFiles.sort((a, b) => b.timestamp - a.timestamp);

  const mostRecentFile = openFiles[0];
  if (!mostRecentFile) {
    return openFiles;
  }

  // If the most recent file is not active, then no file is active.
  if (!mostRecentFile.isActive) {
    openFiles.forEach(clearInactiveFileState);
  } else {
    // The most recent file is active. Ensure it's the only one.
    openFiles.forEach((file, index: number) => {
      if (index !== 0) {
        clearInactiveFileState(file);
      }
    });

    if (mostRecentFile.selectedText) {
      mostRecentFile.selectedText = truncateSelectedText(
        mostRecentFile.selectedText,
      );
    }
  }

  if (openFiles.length > IDE_MAX_OPEN_FILES) {
    return openFiles.slice(0, IDE_MAX_OPEN_FILES);
  }

  return openFiles;
}

export class IdeContextStore {
  private ideContextState?: IdeContext;
  private readonly subscribers = new Set<IdeContextSubscriber>();

  /**
   * Notifies all registered subscribers about the current IDE context.
   */
  private notifySubscribers(): void {
    for (const subscriber of this.subscribers) {
      subscriber(this.ideContextState);
    }
  }

  /**
   * Sets the IDE context and notifies all registered subscribers of the change.
   * @param newIdeContext The new IDE context from the IDE.
   */
  set(newIdeContext: IdeContext): void {
    const { workspaceState } = newIdeContext;
    if (!workspaceState) {
      this.ideContextState = newIdeContext;
      this.notifySubscribers();
      return;
    }

    const { openFiles } = workspaceState;

    if (openFiles && openFiles.length > 0) {
      workspaceState.openFiles = normalizeOpenFiles(openFiles);
    }
    this.ideContextState = newIdeContext;
    this.notifySubscribers();
  }

  /**
   * Clears the IDE context and notifies all registered subscribers of the change.
   */
  clear(): void {
    this.ideContextState = undefined;
    this.notifySubscribers();
  }

  /**
   * Retrieves the current IDE context.
   * @returns The `IdeContext` object if a file is active; otherwise, `undefined`.
   */
  get(): IdeContext | undefined {
    return this.ideContextState;
  }

  /**
   * Subscribes to changes in the IDE context.
   *
   * When the IDE context changes, the provided `subscriber` function will be called.
   * Note: The subscriber is not called with the current value upon subscription.
   *
   * @param subscriber The function to be called when the IDE context changes.
   * @returns A function that, when called, will unsubscribe the provided subscriber.
   */
  subscribe(subscriber: IdeContextSubscriber): () => void {
    this.subscribers.add(subscriber);
    return () => {
      this.subscribers.delete(subscriber);
    };
  }
}

/**
 * The default, shared instance of the IDE context store for the application.
 */
export const ideContextStore = new IdeContextStore();
