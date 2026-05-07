/**
 * @license
 * Copyright 2025 Google LLC
 * SPDX-License-Identifier: Apache-2.0
 */

import { debugLogger } from '../utils/debugLogger.js';

type TelemetryBufferedEvent = () => void | Promise<void>;

const telemetryBuffer: TelemetryBufferedEvent[] = [];
let telemetryInitialized = false;

export function isTelemetrySdkInitialized(): boolean {
  return telemetryInitialized;
}

export function setTelemetrySdkInitialized(value: boolean): void {
  telemetryInitialized = value;

  if (value) {
    void flushTelemetryBuffer();
  }
}

function flushTelemetryBuffer(): Promise<void> {
  if (!telemetryInitialized) {
    return Promise.resolve();
  }

  let nextFlush = Promise.resolve();
  while (telemetryBuffer.length > 0) {
    const fn = telemetryBuffer.shift();
    if (fn) {
      nextFlush = nextFlush.then(async () => {
        try {
          await fn();
        } catch (error) {
          debugLogger.error('Error executing buffered telemetry event', error);
        }
      });
    }
  }
  return nextFlush;
}

export function bufferTelemetryEvent(fn: TelemetryBufferedEvent): void {
  if (telemetryInitialized) {
    void fn();
  } else {
    telemetryBuffer.push(fn);
  }
}
