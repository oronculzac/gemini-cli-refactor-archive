/**
 * @license
 * Copyright 2025 Google LLC
 * SPDX-License-Identifier: Apache-2.0
 */

import type { PartUnion } from '@google/genai';

/**
 * Appends a string of text to the last text part of a prompt, or adds a new
 * text part if the last part is not a text part.
 *
 * @param prompt The prompt to modify.
 * @param textToAppend The text to append to the prompt.
 * @param separator The separator to add between existing text and the new text.
 * @returns The modified prompt.
 */
export function appendToLastTextPart(
  prompt: PartUnion[],
  textToAppend: string,
  separator = '\n\n',
): PartUnion[] {
  if (!textToAppend) {
    return prompt;
  }

  if (prompt.length === 0) {
    return [{ text: textToAppend }];
  }

  const newPrompt = [...prompt];
  const lastPart = newPrompt.at(-1);
  const appendedText = createAppendedTextPartText(textToAppend, separator);
  const updatedLastPart = getUpdatedLastTextPart(lastPart, appendedText);

  if (updatedLastPart !== undefined) {
    newPrompt[newPrompt.length - 1] = updatedLastPart;
  } else {
    newPrompt.push({ text: appendedText });
  }

  return newPrompt;
}

function createAppendedTextPartText(
  textToAppend: string,
  separator: string,
): string {
  return `${separator}${textToAppend}`;
}

function getUpdatedLastTextPart(
  lastPart: PartUnion | undefined,
  appendedText: string,
): PartUnion | undefined {
  if (typeof lastPart === 'string') {
    return `${lastPart}${appendedText}`;
  }

  if (lastPart && 'text' in lastPart) {
    return {
      ...lastPart,
      text: `${lastPart.text}${appendedText}`,
    };
  }

  return undefined;
}
