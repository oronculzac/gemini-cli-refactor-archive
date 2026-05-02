/**
 * @license
 * Copyright 2026 Google LLC
 * SPDX-License-Identifier: Apache-2.0
 */

import os from 'node:os';
import {
  type SandboxManager,
  NoopSandboxManager,
  LocalSandboxManager,
  type GlobalSandboxOptions,
} from './sandboxManager.js';
import { LinuxSandboxManager } from '../sandbox/linux/LinuxSandboxManager.js';
import { MacOsSandboxManager } from '../sandbox/macos/MacOsSandboxManager.js';
import { WindowsSandboxManager } from '../sandbox/windows/WindowsSandboxManager.js';
import type { SandboxConfig } from '../config/sandboxTypes.js';

function createEnabledSandboxManager(
  options: GlobalSandboxOptions,
): SandboxManager {
  switch (os.platform()) {
    case 'win32':
      return new WindowsSandboxManager(options);
    case 'linux':
      return new LinuxSandboxManager(options);
    case 'darwin':
      return new MacOsSandboxManager(options);
    default:
      return new LocalSandboxManager();
  }
}

/**
 * Creates a sandbox manager based on the provided settings.
 */
export function createSandboxManager(
  sandbox: SandboxConfig | undefined,
  options: GlobalSandboxOptions,
  approvalMode?: string,
): SandboxManager {
  if (approvalMode === 'yolo') {
    return new NoopSandboxManager();
  }

  if (!options.modeConfig && options.policyManager && approvalMode) {
    options.modeConfig = options.policyManager.getModeConfig(approvalMode);
  }

  if (sandbox?.enabled) {
    return createEnabledSandboxManager(options);
  }

  return new NoopSandboxManager();
}
