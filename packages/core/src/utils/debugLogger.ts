/**
 * @license
 * Copyright 2025 Google LLC
 * SPDX-License-Identifier: Apache-2.0
 */

/* eslint-disable no-console */
import * as fs from 'node:fs';
import * as util from 'node:util';

/**
 * A simple, centralized logger for developer-facing debug messages.
 *
 * WHY USE THIS?
 * - It makes the INTENT of the log clear (it's for developers, not users).
 * - It provides a single point of control for debug logging behavior.
 * - We can lint against direct `console.*` usage to enforce this pattern.
 *
 * HOW IT WORKS:
 * This is a thin wrapper around the native `console` object. The `ConsolePatcher`
 * will intercept these calls and route them to the debug drawer UI.
 */
class DebugLogger {
  private logStream: fs.WriteStream | undefined;

  constructor() {
    this.logStream = process.env['GEMINI_DEBUG_LOG_FILE']
      ? fs.createWriteStream(process.env['GEMINI_DEBUG_LOG_FILE'], {
          flags: 'a',
        })
      : undefined;
    // Handle potential errors with the stream
    this.logStream?.on('error', (err) => {
      // Log to console as a fallback, but don't crash the app
      console.error('Error writing to debug log stream:', err);
    });
  }

  private createLogEntry(level: string, args: unknown[]): string {
    const message = util.format(...args);
    const timestamp = new Date().toISOString();
    return `[${timestamp}] [${level}] ${message}\n`;
  }

  private writeToFile(level: string, args: unknown[]) {
    if (!this.logStream) {
      return;
    }

    this.logStream.write(this.createLogEntry(level, args));
  }

  private writeWithLevel(
    level: string,
    consoleMethod: (...args: unknown[]) => void,
    args: unknown[],
  ) {
    this.writeToFile(level, args);
    consoleMethod(...args);
  }

  log(...args: unknown[]): void {
    this.writeWithLevel('LOG', console.log, args);
  }

  warn(...args: unknown[]): void {
    this.writeWithLevel('WARN', console.warn, args);
  }

  error(...args: unknown[]): void {
    this.writeWithLevel('ERROR', console.error, args);
  }

  debug(...args: unknown[]): void {
    this.writeWithLevel('DEBUG', console.debug, args);
  }
}

export const debugLogger = new DebugLogger();
