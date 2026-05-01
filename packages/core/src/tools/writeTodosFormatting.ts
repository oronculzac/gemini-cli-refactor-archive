/**
 * @license
 * Copyright 2025 Google LLC
 * SPDX-License-Identifier: Apache-2.0
 */

type TodoDisplayItem = {
  description: string;
  status: string;
};

function formatTodoList(todos: TodoDisplayItem[]): string {
  return todos
    .map((todo, index) => `${index + 1}. [${todo.status}] ${todo.description}`)
    .join('\n');
}

export function createWriteTodosSuccessMessage(
  todos: TodoDisplayItem[],
): string {
  if (todos.length === 0) {
    return 'Successfully cleared the todo list.';
  }

  return `Successfully updated the todo list. The current list is now:\n${formatTodoList(todos)}`;
}
