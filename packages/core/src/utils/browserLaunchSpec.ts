/**
 * @license
 * Copyright 2025 Google LLC
 * SPDX-License-Identifier: Apache-2.0
 */

import { URL } from 'node:url';

export type BrowserLaunchSpec = {
  command: string;
  args: string[];
};

/**
 * Validates that a URL is safe to open in a browser.
 * Only allows HTTP and HTTPS URLs to prevent command injection.
 *
 * @param url The URL to validate
 * @throws Error if the URL is invalid or uses an unsafe protocol
 */
export function validateBrowserLaunchUrl(url: string): void {
  let parsedUrl: URL;

  try {
    parsedUrl = new URL(url);
  } catch (_error) {
    throw new Error(`Invalid URL: ${url}`);
  }

  // Only allow HTTP and HTTPS protocols
  if (parsedUrl.protocol !== 'http:' && parsedUrl.protocol !== 'https:') {
    throw new Error(
      `Unsafe protocol: ${parsedUrl.protocol}. Only HTTP and HTTPS are allowed.`,
    );
  }

  // Additional validation: ensure no newlines or control characters
  // eslint-disable-next-line no-control-regex
  if (/[\r\n\x00-\x1f]/.test(url)) {
    throw new Error('URL contains invalid characters');
  }
}

export function getBrowserLaunchSpec(
  platformName: string,
  url: string,
): BrowserLaunchSpec {
  switch (platformName) {
    case 'darwin':
      return {
        command: 'open',
        args: [url],
      };

    case 'win32':
      return {
        command: 'powershell.exe',
        args: [
          '-NoProfile',
          '-NonInteractive',
          '-WindowStyle',
          'Hidden',
          '-Command',
          `Start-Process '${url.replace(/'/g, "''")}'`,
        ],
      };

    case 'linux':
    case 'freebsd':
    case 'openbsd':
      return {
        command: 'xdg-open',
        args: [url],
      };

    default:
      throw new Error(`Unsupported platform: ${platformName}`);
  }
}
