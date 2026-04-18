/**
 * @license
 * Copyright 2025 Google LLC
 * SPDX-License-Identifier: Apache-2.0
 */

import { getPackageJson } from './package.js';

export enum ReleaseChannel {
  NIGHTLY = 'nightly',
  PREVIEW = 'preview',
  STABLE = 'stable',
}

const cache = new Map<string, ReleaseChannel>();

function getCachedReleaseChannel(cwd: string): ReleaseChannel | undefined {
  return cache.get(cwd);
}

function cacheReleaseChannel(
  cwd: string,
  channel: ReleaseChannel,
): ReleaseChannel {
  cache.set(cwd, channel);
  return channel;
}

function getReleaseChannelForVersion(version: string): ReleaseChannel {
  if (version === '' || version.includes('nightly')) {
    return ReleaseChannel.NIGHTLY;
  }
  if (version.includes('preview')) {
    return ReleaseChannel.PREVIEW;
  }

  return ReleaseChannel.STABLE;
}

/**
 * Clears the cache for testing purposes.
 * @private
 */
export function _clearCache() {
  cache.clear();
}

export async function getReleaseChannel(cwd: string): Promise<ReleaseChannel> {
  const cachedChannel = getCachedReleaseChannel(cwd);
  if (cachedChannel !== undefined) {
    return cachedChannel;
  }

  const packageJson = await getPackageJson(cwd);
  const version = packageJson?.version ?? '';
  const channel = getReleaseChannelForVersion(version);
  return cacheReleaseChannel(cwd, channel);
}

export async function isNightly(cwd: string): Promise<boolean> {
  return (await getReleaseChannel(cwd)) === ReleaseChannel.NIGHTLY;
}

export async function isPreview(cwd: string): Promise<boolean> {
  return (await getReleaseChannel(cwd)) === ReleaseChannel.PREVIEW;
}

export async function isStable(cwd: string): Promise<boolean> {
  return (await getReleaseChannel(cwd)) === ReleaseChannel.STABLE;
}
