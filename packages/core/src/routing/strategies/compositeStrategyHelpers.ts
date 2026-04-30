/**
 * @license
 * Copyright 2025 Google LLC
 * SPDX-License-Identifier: Apache-2.0
 */

export interface CompositeRoutingDecision {
  model: string;
  metadata: {
    source: string;
    latencyMs: number;
    reasoning: string;
    error?: string;
  };
}

export function finalizeCompositeDecision(
  decision: CompositeRoutingDecision,
  compositeName: string,
  elapsedMs: number,
): CompositeRoutingDecision {
  const compositeSource = `${compositeName}/${decision.metadata.source}`;

  // Use the child's latency if it's a meaningful (non-zero) value,
  // otherwise use the total time spent in the composite strategy.
  const latency = decision.metadata.latencyMs || elapsedMs;

  return {
    ...decision,
    metadata: {
      ...decision.metadata,
      source: compositeSource,
      latencyMs: Math.round(latency), // Round to ensure int for telemetry.
    },
  };
}
