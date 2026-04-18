/**
 * @license
 * Copyright 2025 Google LLC
 * SPDX-License-Identifier: Apache-2.0
 */

import type { Attributes } from '@opentelemetry/api';
import type { Config } from '../config/config.js';
import { InstallationManager } from '../utils/installationManager.js';
import { UserAccountManager } from '../utils/userAccountManager.js';

const userAccountManager = new UserAccountManager();
const installationManager = new InstallationManager();

function getOptionalCommonAttributes(config: Config): Attributes {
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

export function getCommonAttributes(config: Config): Attributes {
  return {
    'session.id': config.getSessionId(),
    'installation.id': installationManager.getInstallationId(),
    interactive: config.isInteractive(),
    ...getOptionalCommonAttributes(config),
  };
}
