/**
 * @license
 * Copyright 2025 Google LLC
 * SPDX-License-Identifier: Apache-2.0
 */

import type { IBufferCell, Terminal } from '@xterm/headless';
import { ColorMode, convertColorToHex } from './terminalColors.js';

export { ColorMode, convertColorToHex } from './terminalColors.js';

export interface AnsiToken {
  text: string;
  bold: boolean;
  italic: boolean;
  underline: boolean;
  dim: boolean;
  inverse: boolean;
  fg: string;
  bg: string;
}

export type AnsiLine = AnsiToken[];
export type AnsiOutput = AnsiLine[];

const enum Attribute {
  inverse = 1,
  bold = 2,
  italic = 4,
  underline = 8,
  dim = 16,
}

class Cell {
  private cell: IBufferCell | null = null;
  private x = 0;
  private y = 0;
  private cursorX = 0;
  private cursorY = 0;
  private attributes: number = 0;
  fg = 0;
  bg = 0;
  fgColorMode: ColorMode = ColorMode.DEFAULT;
  bgColorMode: ColorMode = ColorMode.DEFAULT;

  constructor(
    cell: IBufferCell | null,
    x: number,
    y: number,
    cursorX: number,
    cursorY: number,
  ) {
    this.update(cell, x, y, cursorX, cursorY);
  }

  update(
    cell: IBufferCell | null,
    x: number,
    y: number,
    cursorX: number,
    cursorY: number,
  ) {
    this.cell = cell;
    this.x = x;
    this.y = y;
    this.cursorX = cursorX;
    this.cursorY = cursorY;
    this.attributes = 0;

    if (!cell) {
      return;
    }

    if (cell.isInverse()) {
      this.attributes += Attribute.inverse;
    }
    if (cell.isBold()) {
      this.attributes += Attribute.bold;
    }
    if (cell.isItalic()) {
      this.attributes += Attribute.italic;
    }
    if (cell.isUnderline()) {
      this.attributes += Attribute.underline;
    }
    if (cell.isDim()) {
      this.attributes += Attribute.dim;
    }

    if (cell.isFgRGB()) {
      this.fgColorMode = ColorMode.RGB;
    } else if (cell.isFgPalette()) {
      this.fgColorMode = ColorMode.PALETTE;
    } else {
      this.fgColorMode = ColorMode.DEFAULT;
    }

    if (cell.isBgRGB()) {
      this.bgColorMode = ColorMode.RGB;
    } else if (cell.isBgPalette()) {
      this.bgColorMode = ColorMode.PALETTE;
    } else {
      this.bgColorMode = ColorMode.DEFAULT;
    }

    if (this.fgColorMode === ColorMode.DEFAULT) {
      this.fg = -1;
    } else {
      this.fg = cell.getFgColor();
    }

    if (this.bgColorMode === ColorMode.DEFAULT) {
      this.bg = -1;
    } else {
      this.bg = cell.getBgColor();
    }
  }

  isCursor(): boolean {
    return this.x === this.cursorX && this.y === this.cursorY;
  }

  getChars(): string {
    return this.cell?.getChars() || ' ';
  }

  isAttribute(attribute: Attribute): boolean {
    return (this.attributes & attribute) !== 0;
  }

  equals(other: Cell): boolean {
    return (
      this.attributes === other.attributes &&
      this.fg === other.fg &&
      this.bg === other.bg &&
      this.fgColorMode === other.fgColorMode &&
      this.bgColorMode === other.bgColorMode &&
      this.isCursor() === other.isCursor()
    );
  }
}

export function serializeTerminalToObject(
  terminal: Terminal,
  startLine?: number,
  endLine?: number,
): AnsiOutput {
  const buffer = terminal.buffer.active;
  const cursorX = buffer.cursorX;
  const cursorY = buffer.cursorY;
  const defaultFg = '';
  const defaultBg = '';

  const result: AnsiOutput = [];

  // Reuse cell instances
  const lastCell = new Cell(null, -1, -1, cursorX, cursorY);
  const currentCell = new Cell(null, -1, -1, cursorX, cursorY);

  const effectiveStart = startLine ?? buffer.viewportY;
  const effectiveEnd = endLine ?? buffer.viewportY + terminal.rows;

  for (let y = effectiveStart; y < effectiveEnd; y++) {
    const line = buffer.getLine(y);
    const currentLine: AnsiLine = [];
    if (!line) {
      result.push(currentLine);
      continue;
    }

    // Reset lastCell for new line
    lastCell.update(null, -1, -1, cursorX, cursorY);
    let currentText = '';

    for (let x = 0; x < terminal.cols; x++) {
      const cellData = line.getCell(x);
      currentCell.update(cellData || null, x, y, cursorX, cursorY);

      if (x > 0 && !currentCell.equals(lastCell)) {
        if (currentText) {
          const token: AnsiToken = {
            text: currentText,
            bold: lastCell.isAttribute(Attribute.bold),
            italic: lastCell.isAttribute(Attribute.italic),
            underline: lastCell.isAttribute(Attribute.underline),
            dim: lastCell.isAttribute(Attribute.dim),
            inverse:
              lastCell.isAttribute(Attribute.inverse) || lastCell.isCursor(),
            fg: convertColorToHex(lastCell.fg, lastCell.fgColorMode, defaultFg),
            bg: convertColorToHex(lastCell.bg, lastCell.bgColorMode, defaultBg),
          };
          currentLine.push(token);
        }
        currentText = '';
      }
      currentText += currentCell.getChars();
      // Copy state from currentCell to lastCell. Since we can't easily deep copy
      // without allocating, we just update lastCell with the same data.
      lastCell.update(cellData || null, x, y, cursorX, cursorY);
    }

    if (currentText) {
      const token: AnsiToken = {
        text: currentText,
        bold: lastCell.isAttribute(Attribute.bold),
        italic: lastCell.isAttribute(Attribute.italic),
        underline: lastCell.isAttribute(Attribute.underline),
        dim: lastCell.isAttribute(Attribute.dim),
        inverse: lastCell.isAttribute(Attribute.inverse) || lastCell.isCursor(),
        fg: convertColorToHex(lastCell.fg, lastCell.fgColorMode, defaultFg),
        bg: convertColorToHex(lastCell.bg, lastCell.bgColorMode, defaultBg),
      };
      currentLine.push(token);
    }

    result.push(currentLine);
  }

  return result;
}
