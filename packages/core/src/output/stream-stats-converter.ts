/**
 * @license
 * Copyright 2025 Google LLC
 * SPDX-License-Identifier: Apache-2.0
 */

import type { ModelStreamStats, StreamStats } from './types.js';
import type { SessionMetrics } from '../telemetry/uiTelemetry.js';

function createModelStreamStats(
  tokens: SessionMetrics['models'][string]['tokens'],
): ModelStreamStats {
  return {
    total_tokens: tokens.total,
    input_tokens: tokens.prompt,
    output_tokens: tokens.candidates,
    cached: tokens.cached,
    input: tokens.input,
  };
}

/**
 * Converts SessionMetrics to simplified StreamStats format.
 * Includes per-model token breakdowns and aggregated totals.
 * @param metrics - The session metrics from telemetry
 * @param durationMs - The session duration in milliseconds
 * @returns Simplified stats for streaming output
 */
export function convertToStreamStats(
  metrics: SessionMetrics,
  durationMs: number,
): StreamStats {
  const { totalTokens, inputTokens, outputTokens, cached, input, models } =
    Object.entries(metrics.models).reduce(
      (acc, [modelName, modelMetrics]) => {
        const modelStats = createModelStreamStats(modelMetrics.tokens);

        acc.models[modelName] = modelStats;
        acc.totalTokens += modelStats.total_tokens;
        acc.inputTokens += modelStats.input_tokens;
        acc.outputTokens += modelStats.output_tokens;
        acc.cached += modelStats.cached;
        acc.input += modelStats.input;

        return acc;
      },
      {
        totalTokens: 0,
        inputTokens: 0,
        outputTokens: 0,
        cached: 0,
        input: 0,
        models: {} as Record<string, ModelStreamStats>,
      },
    );

  return {
    total_tokens: totalTokens,
    input_tokens: inputTokens,
    output_tokens: outputTokens,
    cached,
    input,
    duration_ms: durationMs,
    tool_calls: metrics.tools.totalCalls,
    models,
  };
}
