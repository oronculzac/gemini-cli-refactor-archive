/**
 * @license
 * Copyright 2025 Google LLC
 * SPDX-License-Identifier: Apache-2.0
 */

import type { Attributes } from '@opentelemetry/api';
import { InstallationManager } from '../utils/installationManager.js';
import { UserAccountManager } from '../utils/userAccountManager.js';

const userAccountManager = new UserAccountManager();
const installationManager = new InstallationManager();

export interface TelemetryAttributesConfig {
  getContentGeneratorConfig(): { authType?: string } | undefined;
  getExperiments(): { experimentIds?: number[] } | undefined;
  getSessionId(): string;
  isInteractive(): boolean;
}

function getOptionalCommonAttributes(
  config: TelemetryAttributesConfig,
): Attributes {
  const email = userAccountManager.getCachedGoogleAccount();
  const authType = config.getContentGeneratorConfig()?.authType;
  const experimentIds = config.getExperiments()?.experimentIds;

  return {
    ...(email ? { 'user.email': email } : {}),
    ...(authType ? { auth_type: authType } : {}),
    ...(experimentIds && experimentIds.length > 0
      ? { 'experiments.ids': experimentIds }
      : {}),
  };
}

export function getCommonAttributes(
  config: TelemetryAttributesConfig,
): Attributes {
  return {
    'session.id': config.getSessionId(),
    'installation.id': installationManager.getInstallationId(),
    interactive: config.isInteractive(),
    ...getOptionalCommonAttributes(config),
  };
}
