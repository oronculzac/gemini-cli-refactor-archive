/**
 * @license
 * Copyright 2025 Google LLC
 * SPDX-License-Identifier: Apache-2.0
 */

type HelpLink = {
  description: string;
  url: string;
};

type HelpDetail = {
  links?: HelpLink[];
};

/**
 * Parses a duration string (e.g., "34.074824224s", "60s", "900ms") and
 * returns the time in seconds.
 */
export function parseDurationInSeconds(duration: string): number | null {
  if (duration.endsWith('ms')) {
    const milliseconds = parseFloat(duration.slice(0, -2));
    return isNaN(milliseconds) ? null : milliseconds / 1000;
  }
  if (duration.endsWith('s')) {
    const seconds = parseFloat(duration.slice(0, -1));
    return isNaN(seconds) ? null : seconds;
  }
  return null;
}

/**
 * Valid Cloud Code API domains for VALIDATION_REQUIRED and quota errors.
 */
const CLOUDCODE_DOMAINS = [
  'cloudcode-pa.googleapis.com',
  'staging-cloudcode-pa.googleapis.com',
  'autopush-cloudcode-pa.googleapis.com',
];

/**
 * Checks if the given domain belongs to a Cloud Code API endpoint.
 * Sanitizes stray characters that SSE stream parsing can inject into the
 * domain string before comparing.
 */
export function isCloudCodeDomain(domain: string): boolean {
  const sanitized = domain.replace(/[^a-zA-Z0-9.-]/g, '');
  return CLOUDCODE_DOMAINS.includes(sanitized);
}

export function getValidationRequiredHelpDetails(helpDetail?: HelpDetail): {
  validationLink?: string;
  validationDescription?: string;
  learnMoreUrl?: string;
} {
  if (!helpDetail?.links || helpDetail.links.length === 0) {
    return {};
  }

  const validationLinkInfo = helpDetail.links[0];
  const validationLink = validationLinkInfo.url;
  const validationDescription = validationLinkInfo.description;

  const learnMoreLink = helpDetail.links.find((link) => {
    if (link.description.toLowerCase().trim() === 'learn more') {
      return true;
    }

    const parsed = URL.parse(link.url);
    return parsed?.hostname === 'support.google.com';
  });

  return {
    validationLink,
    validationDescription,
    learnMoreUrl: learnMoreLink?.url,
  };
}
