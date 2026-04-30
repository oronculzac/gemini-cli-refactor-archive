/**
 * @license
 * Copyright 2025 Google LLC
 * SPDX-License-Identifier: Apache-2.0
 */

export type ThoughtSummary = {
  subject: string;
  description: string;
};

const START_DELIMITER = '**';
const END_DELIMITER = '**';

function toDescriptionOnly(rawText: string): ThoughtSummary {
  return { subject: '', description: rawText.trim() };
}

function findSubjectBounds(
  rawText: string,
): { startIndex: number; endIndex: number } | undefined {
  const startIndex = rawText.indexOf(START_DELIMITER);
  if (startIndex === -1) {
    return undefined;
  }

  const endIndex = rawText.indexOf(
    END_DELIMITER,
    startIndex + START_DELIMITER.length,
  );
  if (endIndex === -1) {
    return undefined;
  }

  return { startIndex, endIndex };
}

function buildDescription(
  rawText: string,
  startIndex: number,
  endIndex: number,
): string {
  return (
    rawText.substring(0, startIndex) +
    rawText.substring(endIndex + END_DELIMITER.length)
  ).trim();
}

/**
 * Parses a raw thought string into a structured ThoughtSummary object.
 *
 * Thoughts are expected to have a bold "subject" part enclosed in double
 * asterisks (e.g., **Subject**). The rest of the string is considered
 * the description. This function only parses the first valid subject found.
 *
 * @param rawText The raw text of the thought.
 * @returns A ThoughtSummary object. If no valid subject is found, the entire
 * string is treated as the description.
 */
export function parseThought(rawText: string): ThoughtSummary {
  const bounds = findSubjectBounds(rawText);
  if (!bounds) {
    return toDescriptionOnly(rawText);
  }

  const subject = rawText
    .substring(bounds.startIndex + START_DELIMITER.length, bounds.endIndex)
    .trim();
  return {
    subject,
    description: buildDescription(rawText, bounds.startIndex, bounds.endIndex),
  };
}
