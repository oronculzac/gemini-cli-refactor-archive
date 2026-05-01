/**
 * @license
 * Copyright 2025 Google LLC
 * SPDX-License-Identifier: Apache-2.0
 */

/**
 * Safely replaces text with literal strings, avoiding ECMAScript GetSubstitution issues.
 * Escapes $ characters to prevent template interpretation.
 */
function escapeReplacementString(newString: string): string {
  if (!newString.includes('$')) {
    return newString;
  }

  return newString.replaceAll('$', '$$$$');
}

const TEMPLATE_PLACEHOLDER_REGEX = /\{\{(\w+)\}\}/g;

function getTemplateReplacement(
  replacements: Record<string, string>,
  key: string,
  fallback: string,
): string {
  return Object.prototype.hasOwnProperty.call(replacements, key)
    ? replacements[key]
    : fallback;
}

export function safeLiteralReplace(
  str: string,
  oldString: string,
  newString: string,
): string {
  if (oldString === '' || !str.includes(oldString)) {
    return str;
  }

  return str.replaceAll(oldString, escapeReplacementString(newString));
}

/**
 * Safely replaces placeholders in a template string with values from a replacements object.
 * This performs a single-pass replacement to prevent double-interpolation attacks.
 *
 * @param template The template string containing {{key}} placeholders.
 * @param replacements A record of keys to their replacement values.
 * @returns The resulting string with placeholders replaced.
 */
export function safeTemplateReplace(
  template: string,
  replacements: Record<string, string>,
): string {
  return template.replace(TEMPLATE_PLACEHOLDER_REGEX, (match, key) =>
    getTemplateReplacement(replacements, key, match),
  );
}
