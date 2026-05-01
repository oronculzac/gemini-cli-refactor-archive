/**
 * @license
 * Copyright 2025 Google LLC
 * SPDX-License-Identifier: Apache-2.0
 */

import { getPaletteColorHex } from './terminalColorPalette.js';

export const enum ColorMode {
  DEFAULT = 0,
  PALETTE = 1,
  RGB = 2,
}

export function convertColorToHex(
  color: number,
  colorMode: ColorMode,
  defaultColor: string,
): string {
  if (colorMode === ColorMode.RGB) {
    return convertRgbColorToHex(color);
  }
  if (colorMode === ColorMode.PALETTE) {
    return getPaletteColorHex(color, defaultColor);
  }
  return defaultColor;
}

function convertRgbColorToHex(color: number): string {
  return `#${getHexByte(color, 16)}${getHexByte(color, 8)}${getHexByte(color, 0)}`;
}

function getHexByte(color: number, shift: number): string {
  return ((color >> shift) & 255).toString(16).padStart(2, '0');
}
