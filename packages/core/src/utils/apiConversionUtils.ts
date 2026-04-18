/**
 * @license
 * Copyright 2025 Google LLC
 * SPDX-License-Identifier: Apache-2.0
 */

import type { GenerateContentParameters } from '@google/genai';

function normalizeSystemInstruction(systemInstruction: unknown): unknown {
  if (typeof systemInstruction === 'string') {
    return {
      parts: [{ text: systemInstruction }],
    };
  }

  if (systemInstruction !== undefined) {
    return systemInstruction;
  }

  return undefined;
}

function applyHoistedConfigFields(
  payload: Record<string, unknown>,
  hoistedConfig: Record<string, unknown>,
): void {
  for (const [key, value] of Object.entries(hoistedConfig)) {
    if (value) {
      payload[key] = value;
    }
  }
}

/**
 * Transforms a standard SDK GenerateContentParameters object into the
 * equivalent REST API payload format. This is primarily used for debugging
 * and exporting requests.
 */
export function convertToRestPayload(
  req: GenerateContentParameters,
): Record<string, unknown> {
  // Extract top-level REST fields from the SDK config object.
  // 'pureGenerationConfig' will capture any remaining hyperparameters (e.g., temperature, topP).
  const {
    systemInstruction: sdkSystemInstruction,
    tools: sdkTools,
    toolConfig: sdkToolConfig,
    safetySettings: sdkSafetySettings,
    cachedContent: sdkCachedContent,
    abortSignal: _sdkAbortSignal, // Exclude JS-specific abort controller
    ...pureGenerationConfig
  } = req.config || {};

  const restPayload: Record<string, unknown> = {
    contents: req.contents,
  };

  // Only include generationConfig if actual hyperparameters exist.
  if (Object.keys(pureGenerationConfig).length > 0) {
    restPayload['generationConfig'] = pureGenerationConfig;
  }

  applyHoistedConfigFields(restPayload, {
    systemInstruction: normalizeSystemInstruction(sdkSystemInstruction),
    tools: sdkTools,
    toolConfig: sdkToolConfig,
    safetySettings: sdkSafetySettings,
    cachedContent: sdkCachedContent,
  });

  return restPayload;
}
