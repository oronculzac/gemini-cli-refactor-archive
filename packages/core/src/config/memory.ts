/**
 * @license
 * Copyright 2025 Google LLC
 * SPDX-License-Identifier: Apache-2.0
 */

export interface HierarchicalMemory {
  global?: string;
  extension?: string;
  project?: string;
  userProjectMemory?: string;
}

const MEMORY_SECTION_LABELS = [
  ['global', 'Global'],
  ['userProjectMemory', 'User Project Memory'],
  ['extension', 'Extension'],
  ['project', 'Project'],
] as const;

function getMemorySections(
  memory: HierarchicalMemory,
): Array<{ name: string; content: string }> {
  const sections: Array<{ name: string; content: string }> = [];

  for (const [key, name] of MEMORY_SECTION_LABELS) {
    const content = memory[key]?.trim();
    if (content) {
      sections.push({ name, content });
    }
  }

  return sections;
}

/**
 * Flattens hierarchical memory into a single string for display or legacy use.
 */
export function flattenMemory(memory?: string | HierarchicalMemory): string {
  if (!memory) return '';
  if (typeof memory === 'string') return memory;

  const sections = getMemorySections(memory);
  if (sections.length === 0) return '';

  return sections.map((s) => `--- ${s.name} ---\n${s.content}`).join('\n\n');
}
