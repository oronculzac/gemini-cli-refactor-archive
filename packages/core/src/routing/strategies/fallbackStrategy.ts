/**
 * @license
 * Copyright 2025 Google LLC
 * SPDX-License-Identifier: Apache-2.0
 */

import { selectModelForAvailability } from '../../availability/policyHelpers.js';
import { resolveModel } from '../../config/models.js';
import type { BaseLlmClient } from '../../core/baseLlmClient.js';
import type {
  RoutingContext,
  RoutingDecision,
  RoutingStrategy,
} from '../routingStrategy.js';
import type { LocalLiteRtLmClient } from '../../core/localLiteRtLmClient.js';
import type { RoutingConfig } from '../routing-config.js';

function buildFallbackDecision(
  requestedModel: string | undefined,
  resolvedModel: string,
  unavailableReason: string | undefined,
  selectedModel: string | null | undefined,
): RoutingDecision | null {
  if (!selectedModel || selectedModel === resolvedModel) {
    return null;
  }

  return {
    model: selectedModel,
    metadata: {
      source: 'fallback',
      latencyMs: 0,
      reasoning: `Model ${requestedModel ?? resolvedModel} is unavailable (${unavailableReason}). Using fallback: ${selectedModel}`,
    },
  };
}

export class FallbackStrategy implements RoutingStrategy {
  readonly name = 'fallback';

  async route(
    context: RoutingContext,
    config: RoutingConfig,
    _baseLlmClient: BaseLlmClient,
    _localLiteRtLmClient: LocalLiteRtLmClient,
  ): Promise<RoutingDecision | null> {
    const requestedModel = context.requestedModel ?? config.getModel();
    const resolvedModel = resolveModel(
      requestedModel,
      config.getGemini31LaunchedSync?.() ?? false,
      config.getGemini31FlashLiteLaunchedSync?.() ?? false,
      false,
      config.getHasAccessToPreviewModel?.() ?? true,
      config,
    );
    const service = config.getModelAvailabilityService();
    const snapshot = service.snapshot(resolvedModel);

    if (snapshot.available) {
      return null;
    }

    const selection = selectModelForAvailability(
      // selectModelForAvailability still accepts the concrete Config type. In
      // production this routing contract is backed by Config; keep the cast
      // local so the routing contract extraction stays scoped.
      // eslint-disable-next-line @typescript-eslint/no-unsafe-type-assertion
      config as Parameters<typeof selectModelForAvailability>[0],
      requestedModel,
    );
    return buildFallbackDecision(
      requestedModel,
      resolvedModel,
      snapshot.reason,
      selection?.selectedModel,
    );
  }
}
