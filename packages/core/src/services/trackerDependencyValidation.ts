/**
 * @license
 * Copyright 2026 Google LLC
 * SPDX-License-Identifier: Apache-2.0
 */

import type { TrackerTask } from './trackerTypes.js';

export type TrackerTaskLookup = (
  id: string,
  errorMessage: string,
  cache?: Map<string, TrackerTask>,
) => Promise<TrackerTask>;

export async function validateNoCircularDependencies(
  task: TrackerTask,
  getTaskOrThrow: TrackerTaskLookup,
): Promise<void> {
  const visited = new Set<string>();
  const stack = new Set<string>();
  const cache = new Map<string, TrackerTask>();
  cache.set(task.id, task);

  const check = async (currentId: string) => {
    if (stack.has(currentId)) {
      throw new Error(
        `Circular dependency detected involving task ${currentId}.`,
      );
    }
    if (visited.has(currentId)) {
      return;
    }

    visited.add(currentId);
    stack.add(currentId);

    const currentTask = await getTaskOrThrow(
      currentId,
      `Dependency ${currentId} not found.`,
      cache,
    );

    for (const depId of currentTask.dependencies) {
      await check(depId);
    }

    stack.delete(currentId);
  };

  await check(task.id);
}
