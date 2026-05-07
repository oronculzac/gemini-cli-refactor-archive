/**
 * @license
 * Copyright 2025 Google LLC
 * SPDX-License-Identifier: Apache-2.0
 */

import type { BaseLlmClient } from '../core/baseLlmClient.js';
import type { LocalLiteRtLmClient } from '../core/localLiteRtLmClient.js';
import type { ModelAvailabilityService } from '../availability/modelAvailabilityService.js';
import type { ApprovalMode } from '../protocol/approval-mode.js';
import type { ModelCapabilityContext } from '../config/models.js';

/**
 * Routing-specific subset of config used by the model routing subsystem.
 * Keep this contract narrow to avoid importing Config directly.
 */
export type GemmaModelRouterSettings = {
  enabled?: boolean;
  classifier?: {
    model?: string;
    host?: string;
  };
};

/**
 * Contract consumed by routing implementations for model routing decisions.
 */
export interface RoutingConfig extends ModelCapabilityContext {
  getModel(): string;
  getBaseLlmClient(): BaseLlmClient;
  getLocalLiteRtLmClient(): LocalLiteRtLmClient;
  getGemmaModelRouterSettings(): GemmaModelRouterSettings | undefined;

  getNumericalRoutingEnabled(): Promise<boolean>;
  getResolvedClassifierThreshold(): Promise<number>;
  getClassifierThreshold(): Promise<number | undefined>;
  getPlanModeRoutingEnabled(): Promise<boolean>;
  getApprovalMode(): ApprovalMode;
  getApprovedPlanPath(): string | undefined;

  getUseCustomToolModel(): Promise<boolean>;
  getGemini31Launched(): Promise<boolean>;
  getGemini31FlashLiteLaunched(): Promise<boolean>;
  getHasAccessToPreviewModel(): boolean;

  getModelAvailabilityService(): ModelAvailabilityService;

  getGemini31LaunchedSync(): boolean;
  getGemini31FlashLiteLaunchedSync(): boolean;

  getContentGeneratorConfig(): {
    authType?: string;
  };
}
