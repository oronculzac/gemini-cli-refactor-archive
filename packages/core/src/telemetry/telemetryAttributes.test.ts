/**
 * @license
 * Copyright 2026 Google LLC
 * SPDX-License-Identifier: Apache-2.0
 */

import { beforeEach, describe, expect, it, vi } from 'vitest';
import type { Config } from '../config/config.js';

type LoadOptions = {
  authType?: string;
  email?: string;
  experimentIds?: string[];
  installationId?: string;
  interactive?: boolean;
  sessionId?: string;
};

async function loadGetCommonAttributes(options: LoadOptions = {}) {
  vi.resetModules();

  vi.doMock('../utils/userAccountManager.js', () => ({
    UserAccountManager: vi.fn(() => ({
      getCachedGoogleAccount: () => options.email,
    })),
  }));

  vi.doMock('../utils/installationManager.js', () => ({
    InstallationManager: vi.fn(() => ({
      getInstallationId: () => options.installationId ?? 'install-123',
    })),
  }));

  const { getCommonAttributes } = await import('./telemetryAttributes.js');
  const config = {
    getContentGeneratorConfig: () =>
      options.authType ? { authType: options.authType } : undefined,
    getExperiments: () =>
      options.experimentIds
        ? { experimentIds: options.experimentIds }
        : undefined,
    getSessionId: () => options.sessionId ?? 'session-123',
    isInteractive: () => options.interactive ?? true,
  } as Config;

  return { config, getCommonAttributes };
}

describe('getCommonAttributes', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it('returns required attributes when optional values are absent', async () => {
    const { config, getCommonAttributes } = await loadGetCommonAttributes({
      interactive: false,
      sessionId: 'session-abc',
    });

    expect(getCommonAttributes(config)).toEqual({
      'installation.id': 'install-123',
      'session.id': 'session-abc',
      interactive: false,
    });
  });

  it('includes optional email, auth type, and experiment ids when present', async () => {
    const { config, getCommonAttributes } = await loadGetCommonAttributes({
      authType: 'use-gemini',
      email: 'user@example.com',
      experimentIds: ['exp-a', 'exp-b'],
    });

    expect(getCommonAttributes(config)).toEqual({
      'experiments.ids': ['exp-a', 'exp-b'],
      'installation.id': 'install-123',
      'session.id': 'session-123',
      'user.email': 'user@example.com',
      auth_type: 'use-gemini',
      interactive: true,
    });
  });

  it('omits experiment ids when the list is empty', async () => {
    const { config, getCommonAttributes } = await loadGetCommonAttributes({
      experimentIds: [],
    });

    expect(getCommonAttributes(config)).not.toHaveProperty('experiments.ids');
  });
});
