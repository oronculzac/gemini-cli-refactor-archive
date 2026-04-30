/**
 * @license
 * Copyright 2026 Google LLC
 * SPDX-License-Identifier: Apache-2.0
 */

/**
 * Source of an injection into the model conversation.
 * - `user_steering`: Interactive guidance from the user (gated on model steering).
 * - `background_completion`: Output from a backgrounded execution that has finished.
 */
export type InjectionSource = 'user_steering' | 'background_completion';

export type InjectionRecord = {
  text: string;
  source: InjectionSource;
  timestamp: number;
};

export function getInjectionTexts(
  injections: InjectionRecord[],
  source?: InjectionSource,
): string[] {
  const items = source
    ? injections.filter((injection) => injection.source === source)
    : injections;
  return items.map((injection) => injection.text);
}
