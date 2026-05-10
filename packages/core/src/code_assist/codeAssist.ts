/**
 * @license
 * Copyright 2025 Google LLC
 * SPDX-License-Identifier: Apache-2.0
 */

import {
  AuthType,
  type ContentGenerator,
} from '../core/contentGeneratorTypes.js';
import { getOauthClient } from './oauth2.js';
import { setupUser } from './setup.js';
import { CodeAssistServer, type HttpOptions } from './server.js';

export type CodeAssistConfig = Parameters<typeof getOauthClient>[1] &
  Parameters<typeof setupUser>[1] &
  ConstructorParameters<typeof CodeAssistServer>[7] & {
    getContentGenerator(): ContentGenerator | undefined;
  };

export async function createCodeAssistContentGenerator(
  httpOptions: HttpOptions,
  authType: AuthType,
  config: CodeAssistConfig,
  sessionId?: string,
): Promise<ContentGenerator> {
  if (
    authType === AuthType.LOGIN_WITH_GOOGLE ||
    authType === AuthType.COMPUTE_ADC
  ) {
    const authClient = await getOauthClient(authType, config);
    const userData = await setupUser(authClient, config, httpOptions);
    return new CodeAssistServer(
      authClient,
      userData.projectId,
      httpOptions,
      sessionId,
      userData.userTier,
      userData.userTierName,
      userData.paidTier,
      config,
    );
  }

  throw new Error(`Unsupported authType: ${authType}`);
}

interface WrappedGenerator {
  getWrapped(): ContentGenerator | undefined;
}

function isWrappedGenerator(server: unknown): server is WrappedGenerator {
  if (typeof server !== 'object' || server === null) {
    return false;
  }
  const candidate = server as { getWrapped?: unknown };
  return typeof candidate.getWrapped === 'function';
}

export function getCodeAssistServer(
  config: CodeAssistConfig,
): CodeAssistServer | undefined {
  let server = config.getContentGenerator();

  // Unwrap LoggingContentGenerator if present
  if (isWrappedGenerator(server)) {
    server = server.getWrapped();
  }

  if (!(server instanceof CodeAssistServer)) {
    return undefined;
  }
  return server;
}
