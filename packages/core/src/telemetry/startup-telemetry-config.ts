/**
 * @license
 * Copyright 2025 Google LLC
 * SPDX-License-Identifier: Apache-2.0
 */

/**
 * Minimal configuration interface required by StartupProfiler.
 * This leaf interface breaks the circular dependency between StartupProfiler and Config.
 */
export interface StartupTelemetryConfig {
  getContentGeneratorConfig(): { authType?: string } | undefined;
  getExperiments(): { experimentIds?: string[] } | undefined;
  getSessionId(): string;
  isInteractive(): boolean;
}
