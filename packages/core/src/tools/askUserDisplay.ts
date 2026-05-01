/**
 * @license
 * Copyright 2026 Google LLC
 * SPDX-License-Identifier: Apache-2.0
 */

type AskUserDisplayQuestion = {
  header?: string;
};

export function formatAskUserAnswerDisplay(
  question: AskUserDisplayQuestion | undefined,
  index: string,
  answer: string,
): string {
  const category = question?.header ?? `Q${index}`;
  const prefix = `  ${category} → `;
  const indent = ' '.repeat(prefix.length);

  const lines = answer.split('\n');
  return prefix + lines.join('\n' + indent);
}
