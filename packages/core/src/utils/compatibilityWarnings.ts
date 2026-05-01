/**
 * @license
 * Copyright 2026 Google LLC
 * SPDX-License-Identifier: Apache-2.0
 */

export enum WarningPriority {
  Low = 'low',
  High = 'high',
}

export interface StartupWarning {
  id: string;
  message: string;
  priority: WarningPriority;
}

export function pushWarningIf(
  warnings: StartupWarning[],
  condition: boolean,
  warning: StartupWarning,
): void {
  if (condition) {
    warnings.push(warning);
  }
}

export function appendColorWarnings(
  warnings: StartupWarning[],
  supports256Colors: boolean,
  supportsTrueColor: boolean,
  isAppleTerminal: boolean,
): void {
  if (!supports256Colors) {
    warnings.push({
      id: '256-color',
      message:
        'Warning: 256-color support not detected. Using a terminal with at least 256-color support is recommended for a better visual experience.',
      priority: WarningPriority.High,
    });
    return;
  }

  if (!supportsTrueColor && !isAppleTerminal) {
    warnings.push({
      id: 'true-color',
      message:
        'Warning: True color (24-bit) support not detected. Using a terminal with true color enabled will result in a better visual experience.',
      priority: WarningPriority.Low,
    });
  }
}
