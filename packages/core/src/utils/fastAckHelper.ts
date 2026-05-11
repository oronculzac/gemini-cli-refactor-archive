/**
 * @license
 * Copyright 2026 Google LLC
 * SPDX-License-Identifier: Apache-2.0
 */

import { LlmRole } from '../telemetry/llmRole.js';
import type { BaseLlmClient } from '../core/baseLlmClient.js';
import type { ModelConfigKey } from '../services/modelConfigService.js';
import { debugLogger } from './debugLogger.js';
import { getResponseText } from './partUtils.js';
import { getErrorMessage } from './errors.js';
import {
  formatBackgroundCompletionForModel,
  formatUserHintsForModel,
  buildUserSteeringHintPrompt,
  USER_STEERING_INSTRUCTION,
  buildSteeringFallbackMessage,
  normalizeSpace,
  truncateFastAckInput as truncateFastAckInputText,
  truncateFastAckOutput,
  wrapInput,
} from './fastAckText.js';

export const DEFAULT_FAST_ACK_MODEL_CONFIG_KEY: ModelConfigKey = {
  model: 'fast-ack-helper',
};

export const DEFAULT_MAX_INPUT_CHARS = 1200;
export const DEFAULT_MAX_OUTPUT_CHARS = 180;

export {
  formatBackgroundCompletionForModel,
  formatUserHintsForModel,
  buildUserSteeringHintPrompt,
  normalizeSpace,
  USER_STEERING_INSTRUCTION,
};

const STEERING_ACK_INSTRUCTION =
  'Write one short, friendly sentence acknowledging a user steering update for an in-progress task. ' +
  'Be concrete when possible (e.g., mention skipped/cancelled item numbers). ' +
  'Do not apologize, do not mention internal policy, and do not add extra steps.';
const STEERING_ACK_TIMEOUT_MS = 1200;
const STEERING_ACK_MAX_INPUT_CHARS = 320;
const STEERING_ACK_MAX_OUTPUT_CHARS = 90;

export async function generateSteeringAckMessage(
  llmClient: BaseLlmClient,
  hintText: string,
): Promise<string> {
  const fallbackText = buildSteeringFallbackMessage(hintText);

  const abortController = new AbortController();
  const timeout = setTimeout(
    () => abortController.abort(),
    STEERING_ACK_TIMEOUT_MS,
  );

  try {
    return await generateFastAckText(llmClient, {
      instruction: STEERING_ACK_INSTRUCTION,
      input: normalizeSpace(hintText),
      fallbackText,
      abortSignal: abortController.signal,
      maxInputChars: STEERING_ACK_MAX_INPUT_CHARS,
      maxOutputChars: STEERING_ACK_MAX_OUTPUT_CHARS,
      promptId: 'steering-ack',
    });
  } finally {
    clearTimeout(timeout);
  }
}

export interface GenerateFastAckTextOptions {
  instruction: string;
  input: string;
  fallbackText: string;
  abortSignal: AbortSignal;
  promptId: string;
  modelConfigKey?: ModelConfigKey;
  maxInputChars?: number;
  maxOutputChars?: number;
}

export function truncateFastAckInput(
  input: string,
  maxInputChars: number = DEFAULT_MAX_INPUT_CHARS,
): string {
  return truncateFastAckInputText(input, maxInputChars);
}

export async function generateFastAckText(
  llmClient: BaseLlmClient,
  options: GenerateFastAckTextOptions,
): Promise<string> {
  const {
    instruction,
    input,
    fallbackText,
    abortSignal,
    promptId,
    modelConfigKey = DEFAULT_FAST_ACK_MODEL_CONFIG_KEY,
    maxInputChars = DEFAULT_MAX_INPUT_CHARS,
    maxOutputChars = DEFAULT_MAX_OUTPUT_CHARS,
  } = options;

  const safeInstruction = instruction.trim();
  if (!safeInstruction) {
    return fallbackText;
  }

  const safeInput = truncateFastAckInput(input.trim(), maxInputChars);
  const prompt = `${safeInstruction}\n\nUser input:\n${wrapInput(safeInput)}`;

  try {
    const response = await llmClient.generateContent({
      modelConfigKey,
      contents: [{ role: 'user', parts: [{ text: prompt }] }],
      role: LlmRole.UTILITY_FAST_ACK_HELPER,
      abortSignal,
      promptId,
      maxAttempts: 1, // Fast path, don't retry much
    });

    const responseText = normalizeSpace(getResponseText(response) || '');
    if (!responseText) {
      return fallbackText;
    }

    return truncateFastAckOutput(responseText, maxOutputChars);
  } catch (error) {
    debugLogger.debug(
      `[FastAckHelper] Generation failed: ${getErrorMessage(error)}`,
    );
    return fallbackText;
  }
}
