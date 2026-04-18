/**
 * @license
 * Copyright 2026 Google LLC
 * SPDX-License-Identifier: Apache-2.0
 */

/**
 * Converts a camelCase string to a Space Case string.
 * e.g., "camelCaseString" -> "Camel Case String"
 */
function camelToSpace(text: string): string {
  const result = text.replace(/([A-Z])/g, ' $1');
  return result.charAt(0).toUpperCase() + result.slice(1).trim();
}

/**
 * Converts a JSON-compatible value into a readable Markdown representation.
 *
 * @param data The data to convert.
 * @param indent The current indentation level (for internal recursion).
 * @returns A Markdown string representing the data.
 */
export function jsonToMarkdown(data: unknown, indent = 0): string {
  const spacing = '  '.repeat(indent);

  if (data === null) {
    return 'null';
  }

  if (data === undefined) {
    return 'undefined';
  }

  if (Array.isArray(data)) {
    if (data.length === 0) {
      return '[]';
    }

    if (isArrayOfSimilarObjects(data)) {
      return renderTable(data, indent);
    }

    return data
      .map((item) => {
        if (hasNestedMarkdownContent(item)) {
          const rendered = jsonToMarkdown(item, indent + 1);
          return `${spacing}-\n${rendered}`;
        }
        const rendered = jsonToMarkdown(item, indent + 1).trimStart();
        return `${spacing}- ${rendered}`;
      })
      .join('\n');
  }

  if (isRecord(data)) {
    const entries = Object.entries(data);
    if (entries.length === 0) {
      return '{}';
    }

    return entries
      .map(([key, value]) => {
        const displayKey = camelToSpace(key);
        if (hasNestedMarkdownContent(value)) {
          const renderedValue = jsonToMarkdown(value, indent + 1);
          return `${spacing}- **${displayKey}**:\n${renderedValue}`;
        }
        const renderedValue = jsonToMarkdown(value, indent + 1).trimStart();
        return `${spacing}- **${displayKey}**: ${renderedValue}`;
      })
      .join('\n');
  }

  if (typeof data === 'string') {
    return data
      .split('\n')
      .map((line, i) => (i === 0 ? line : spacing + line))
      .join('\n');
  }

  return String(data);
}

/**
 * Safely attempts to parse a string as JSON and convert it to Markdown.
 * If parsing fails, returns the original string.
 *
 * @param text The text to potentially convert.
 * @returns The Markdown representation or the original text.
 */
export function safeJsonToMarkdown(text: string): string {
  const parsed = tryParseJson(text);
  if (parsed === undefined) {
    return text;
  }
  return jsonToMarkdown(parsed);
}

export function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null && !Array.isArray(value);
}

function hasNestedMarkdownContent(value: unknown): boolean {
  return Array.isArray(value)
    ? value.length > 0
    : isRecord(value) && Object.keys(value).length > 0;
}

function tryParseJson(text: string): unknown | undefined {
  try {
    return JSON.parse(text);
  } catch {
    return undefined;
  }
}

function isArrayOfSimilarObjects(
  data: unknown[],
): data is Array<Record<string, unknown>> {
  if (data.length === 0) {
    return false;
  }
  if (!data.every(isRecord)) return false;
  const firstKeys = Object.keys(data[0]).sort().join(',');
  return data.every((item) => Object.keys(item).sort().join(',') === firstKeys);
}

function stringifyTableCell(value: unknown): string {
  return typeof value === 'object' && value !== null
    ? JSON.stringify(value)
    : String(value);
}

function escapeTableCell(value: string): string {
  return value.replace(/\\/g, '\\\\').replace(/\|/g, '\\|').replace(/\n/g, ' ');
}

function renderTable(data: Array<Record<string, unknown>>, indent = 0): string {
  const spacing = '  '.repeat(indent);
  const keys = Object.keys(data[0]);
  const displayKeys = keys.map(camelToSpace);
  const header = `${spacing}| ${displayKeys.join(' | ')} |`;
  const separator = `${spacing}| ${keys.map(() => '---').join(' | ')} |`;
  const rows = data.map(
    (item) =>
      `${spacing}| ${keys
        .map((key) => escapeTableCell(stringifyTableCell(item[key])))
        .join(' | ')} |`,
  );
  return [header, separator, ...rows].join('\n');
}
