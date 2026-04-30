/**
 * @license
 * Copyright 2026 Google LLC
 * SPDX-License-Identifier: Apache-2.0
 */

const MEMORY_SECTION_LABELS = [
  ['global', 'Global'],
  ['userProjectMemory', 'User Project Memory'],
  ['extension', 'Extension'],
  ['project', 'Project'],
] as const;

type MemorySectionKey = (typeof MEMORY_SECTION_LABELS)[number][0];
type MemorySections = Partial<Record<MemorySectionKey, string>>;

export function getMemorySections(
  memory: MemorySections,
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
