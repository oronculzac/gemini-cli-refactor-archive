/**
 * @license
 * Copyright 2025 Google LLC
 * SPDX-License-Identifier: Apache-2.0
 */

import { FatalConfigError } from '../utils/errors.js';
import type { TelemetrySettings } from './telemetrySettings.js';
import { TelemetryTarget } from './telemetryTarget.js';

const TRUE_ENV_FLAG_VALUES = new Set(['true', '1']);
const TELEMETRY_TARGET_VALUES = {
  [TelemetryTarget.LOCAL]: TelemetryTarget.LOCAL,
  [TelemetryTarget.GCP]: TelemetryTarget.GCP,
} as const;
const OTLP_PROTOCOL_VALUES = {
  grpc: 'grpc',
  http: 'http',
} as const;

function isTelemetryTargetValue(
  value: string | TelemetryTarget,
): value is keyof typeof TELEMETRY_TARGET_VALUES {
  return Object.hasOwn(TELEMETRY_TARGET_VALUES, value);
}

function isOtlpProtocolValue(
  value: string,
): value is keyof typeof OTLP_PROTOCOL_VALUES {
  return Object.hasOwn(OTLP_PROTOCOL_VALUES, value);
}

/**
 * Parse a boolean environment flag. Accepts 'true'/'1' as true.
 */
export function parseBooleanEnvFlag(
  value: string | undefined,
): boolean | undefined {
  return value === undefined ? undefined : TRUE_ENV_FLAG_VALUES.has(value);
}

/**
 * Normalize a telemetry target value into TelemetryTarget or undefined.
 */
export function parseTelemetryTargetValue(
  value: string | TelemetryTarget | undefined,
): TelemetryTarget | undefined {
  if (value === undefined || !isTelemetryTargetValue(value)) {
    return undefined;
  }

  return TELEMETRY_TARGET_VALUES[value];
}

/**
 * Normalize an OTLP protocol value into the accepted protocol or undefined.
 */
export function parseTelemetryOtlpProtocolValue(
  value: string | undefined,
):
  | (typeof OTLP_PROTOCOL_VALUES)[keyof typeof OTLP_PROTOCOL_VALUES]
  | undefined {
  if (value === undefined || !isOtlpProtocolValue(value)) {
    return undefined;
  }

  return OTLP_PROTOCOL_VALUES[value];
}

export interface TelemetryArgOverrides {
  telemetry?: boolean;
  telemetryTarget?: string | TelemetryTarget;
  telemetryOtlpEndpoint?: string;
  telemetryOtlpProtocol?: string;
  telemetryLogPrompts?: boolean;
  telemetryOutfile?: string;
}

function getResolvedOtlpEndpoint(options: {
  argv: TelemetryArgOverrides;
  env: Record<string, string | undefined>;
  settings: TelemetrySettings;
}): string | undefined {
  return (
    options.argv.telemetryOtlpEndpoint ??
    options.env['GEMINI_TELEMETRY_OTLP_ENDPOINT'] ??
    options.env['OTEL_EXPORTER_OTLP_ENDPOINT'] ??
    options.settings.otlpEndpoint
  );
}

function getResolvedUseCliAuth(options: {
  env: Record<string, string | undefined>;
  settings: TelemetrySettings;
}): boolean | undefined {
  return (
    parseBooleanEnvFlag(options.env['GEMINI_TELEMETRY_USE_CLI_AUTH']) ??
    options.settings.useCliAuth
  );
}

function getResolvedUseCollector(options: {
  env: Record<string, string | undefined>;
  settings: TelemetrySettings;
}): boolean | undefined {
  return (
    parseBooleanEnvFlag(options.env['GEMINI_TELEMETRY_USE_COLLECTOR']) ??
    options.settings.useCollector
  );
}

/**
 * Build TelemetrySettings by resolving from argv (highest), env, then settings.
 */
export async function resolveTelemetrySettings(options: {
  argv?: TelemetryArgOverrides;
  env?: Record<string, string | undefined>;
  settings?: TelemetrySettings;
}): Promise<TelemetrySettings> {
  const argv = options.argv ?? {};
  const env = options.env ?? {};
  const settings = options.settings ?? {};

  const enabled =
    argv.telemetry ??
    parseBooleanEnvFlag(env['GEMINI_TELEMETRY_ENABLED']) ??
    settings.enabled;

  const rawTarget =
    argv.telemetryTarget ??
    env['GEMINI_TELEMETRY_TARGET'] ??
    (settings.target as string | TelemetryTarget | undefined);
  const target = parseTelemetryTargetValue(rawTarget);
  if (rawTarget !== undefined && target === undefined) {
    throw new FatalConfigError(
      `Invalid telemetry target: ${String(
        rawTarget,
      )}. Valid values are: local, gcp`,
    );
  }

  const otlpEndpoint = getResolvedOtlpEndpoint({ argv, env, settings });

  const rawProtocol =
    argv.telemetryOtlpProtocol ??
    env['GEMINI_TELEMETRY_OTLP_PROTOCOL'] ??
    settings.otlpProtocol;
  const otlpProtocol = parseTelemetryOtlpProtocolValue(rawProtocol);
  if (rawProtocol !== undefined && otlpProtocol === undefined) {
    throw new FatalConfigError(
      `Invalid telemetry OTLP protocol: ${String(
        rawProtocol,
      )}. Valid values are: grpc, http`,
    );
  }

  const logPrompts =
    argv.telemetryLogPrompts ??
    parseBooleanEnvFlag(env['GEMINI_TELEMETRY_LOG_PROMPTS']) ??
    settings.logPrompts;

  const outfile =
    argv.telemetryOutfile ??
    env['GEMINI_TELEMETRY_OUTFILE'] ??
    settings.outfile;

  const useCollector = getResolvedUseCollector({ env, settings });

  return {
    enabled,
    target,
    otlpEndpoint,
    otlpProtocol,
    logPrompts,
    outfile,
    useCollector,
    useCliAuth: getResolvedUseCliAuth({ env, settings }),
  };
}
