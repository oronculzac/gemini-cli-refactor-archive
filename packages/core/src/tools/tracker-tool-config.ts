/**
 * @license
 * Copyright 2026 Google LLC
 * SPDX-License-Identifier: Apache-2.0
 */

import type { TrackerService } from '../services/trackerService.js';

/**
 * Minimal contract required by tracker tools.
 *
 * Config now passes itself in as this narrower interface so tracker tools
 * no longer depend on the full config export, which is the source of the
 * 2-node cycle with config/config.ts.
 */
export interface TrackerToolConfig {
  getTrackerService(): TrackerService;
}
