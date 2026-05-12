/**
 * @license
 * Copyright 2025 Google LLC
 * SPDX-License-Identifier: Apache-2.0
 */

import type { GeminiCLIExtension } from '../config/types.js';

export interface ExtensionsCommandConfig {
  getExtensions(): GeminiCLIExtension[];
}

export function listExtensions(config: ExtensionsCommandConfig) {
  return config.getExtensions();
}
