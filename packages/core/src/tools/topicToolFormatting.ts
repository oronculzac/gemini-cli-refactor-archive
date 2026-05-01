/**
 * @license
 * Copyright 2026 Google LLC
 * SPDX-License-Identifier: Apache-2.0
 */

export interface TopicToolFormattedResult {
  llmContent: string;
  returnDisplay: string;
}

function formatStrategicIntentBlock(strategicIntent: string): string {
  return `> [!STRATEGY]\n> **Intent:** ${strategicIntent}`;
}

export function formatNewTopicUpdate(
  currentTopic: string,
  summary?: string,
  strategicIntent?: string,
): TopicToolFormattedResult {
  const topicSummary = summary || '...';
  let llmContent = `Current topic: "${currentTopic}"\nTopic summary: ${topicSummary}`;
  let returnDisplay = `## 📂 Topic: **${currentTopic}**\n\n**Summary:**\n${topicSummary}`;

  if (strategicIntent && strategicIntent.trim()) {
    const trimmedIntent = strategicIntent.trim();
    llmContent += `\n\nStrategic Intent: ${trimmedIntent}`;
    returnDisplay += `\n\n${formatStrategicIntentBlock(trimmedIntent)}`;
  }

  return {
    llmContent,
    returnDisplay,
  };
}

export function formatTacticalIntentUpdate(
  currentIntent: string,
): TopicToolFormattedResult {
  return {
    llmContent: `Strategic Intent: ${currentIntent}`,
    returnDisplay: formatStrategicIntentBlock(currentIntent),
  };
}
