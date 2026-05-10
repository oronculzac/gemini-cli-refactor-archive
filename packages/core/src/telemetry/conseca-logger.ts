/**
 * @license
 * Copyright 2025 Google LLC
 * SPDX-License-Identifier: Apache-2.0
 */

import { logs, type LogRecord } from '@opentelemetry/api-logs';
import { SERVICE_NAME } from './constants.js';
import { isTelemetrySdkInitialized } from './telemetry-state.js';
import {
  ClearcutLogger,
  EventNames,
} from './clearcut-logger/clearcut-logger.js';
import { EventMetadataKey } from './clearcut-logger/event-metadata-key.js';
import { safeJsonStringify } from '../utils/safeJsonStringify.js';
import type {
  ConsecaPolicyGenerationEvent,
  ConsecaVerdictEvent,
} from './types.js';
import { debugLogger } from '../utils/debugLogger.js';
import type { TelemetryAttributesConfig } from './telemetryAttributes.js';

export interface ConsecaTelemetryConfig extends TelemetryAttributesConfig {
  getUsageStatisticsEnabled(): boolean;
  getDebugMode(): boolean;
}

type ConsecaOpenTelemetryConfig = Parameters<
  ConsecaPolicyGenerationEvent['toOpenTelemetryAttributes']
>[0];
type ConsecaClearcutConfig = Parameters<typeof ClearcutLogger.getInstance>[0];

function asConsecaOpenTelemetryConfig(
  config: ConsecaTelemetryConfig,
): ConsecaOpenTelemetryConfig {
  // Conseca event methods still expose Config; keep that legacy edge at this boundary.
  // eslint-disable-next-line @typescript-eslint/no-unsafe-type-assertion
  return config as unknown as ConsecaOpenTelemetryConfig;
}

function asConsecaClearcutConfig(
  config: ConsecaTelemetryConfig,
): ConsecaClearcutConfig {
  // Clearcut still needs a broader telemetry surface; production callers pass the real Config object.
  // eslint-disable-next-line @typescript-eslint/no-unsafe-type-assertion
  return config as unknown as ConsecaClearcutConfig;
}

export function logConsecaPolicyGeneration(
  config: ConsecaTelemetryConfig,
  event: ConsecaPolicyGenerationEvent,
): void {
  debugLogger.debug('Conseca Policy Generation Event:', event);
  const clearcutLogger = ClearcutLogger.getInstance(
    asConsecaClearcutConfig(config),
  );
  if (clearcutLogger) {
    const data = [
      {
        gemini_cli_key: EventMetadataKey.CONSECA_USER_PROMPT,
        value: safeJsonStringify(event.user_prompt),
      },
      {
        gemini_cli_key: EventMetadataKey.CONSECA_TRUSTED_CONTENT,
        value: safeJsonStringify(event.trusted_content),
      },
      {
        gemini_cli_key: EventMetadataKey.CONSECA_GENERATED_POLICY,
        value: safeJsonStringify(event.policy),
      },
    ];

    if (event.error) {
      data.push({
        gemini_cli_key: EventMetadataKey.CONSECA_ERROR,
        value: event.error,
      });
    }

    clearcutLogger.enqueueLogEvent(
      clearcutLogger.createLogEvent(EventNames.CONSECA_POLICY_GENERATION, data),
    );
  }

  if (!isTelemetrySdkInitialized()) return;

  const logger = logs.getLogger(SERVICE_NAME);
  const logRecord: LogRecord = {
    body: event.toLogBody(),
    attributes: event.toOpenTelemetryAttributes(
      asConsecaOpenTelemetryConfig(config),
    ),
  };
  logger.emit(logRecord);
}

export function logConsecaVerdict(
  config: ConsecaTelemetryConfig,
  event: ConsecaVerdictEvent,
): void {
  debugLogger.debug('Conseca Verdict Event:', event);
  const clearcutLogger = ClearcutLogger.getInstance(
    asConsecaClearcutConfig(config),
  );
  if (clearcutLogger) {
    const data = [
      {
        gemini_cli_key: EventMetadataKey.CONSECA_USER_PROMPT,
        value: safeJsonStringify(event.user_prompt),
      },
      {
        gemini_cli_key: EventMetadataKey.CONSECA_GENERATED_POLICY,
        value: safeJsonStringify(event.policy),
      },
      {
        gemini_cli_key: EventMetadataKey.GEMINI_CLI_TOOL_CALL_NAME,
        value: safeJsonStringify(event.tool_call),
      },
      {
        gemini_cli_key: EventMetadataKey.CONSECA_VERDICT_RESULT,
        value: safeJsonStringify(event.verdict),
      },
      {
        gemini_cli_key: EventMetadataKey.CONSECA_VERDICT_RATIONALE,
        value: event.verdict_rationale,
      },
    ];

    if (event.error) {
      data.push({
        gemini_cli_key: EventMetadataKey.CONSECA_ERROR,
        value: event.error,
      });
    }

    clearcutLogger.enqueueLogEvent(
      clearcutLogger.createLogEvent(EventNames.CONSECA_VERDICT, data),
    );
  }

  if (!isTelemetrySdkInitialized()) return;

  const logger = logs.getLogger(SERVICE_NAME);
  const logRecord: LogRecord = {
    body: event.toLogBody(),
    attributes: event.toOpenTelemetryAttributes(
      asConsecaOpenTelemetryConfig(config),
    ),
  };
  logger.emit(logRecord);
}
