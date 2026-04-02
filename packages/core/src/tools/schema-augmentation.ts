/**
 * @license
 * Copyright 2025 Google LLC
 * SPDX-License-Identifier: Apache-2.0
 */

import { isRecord } from '../utils/markdownUtils.js';
import type { ToolParameterSchema } from '../protocol/tool-parameter-schema.js';

function isParameterSchema(obj: unknown): obj is ToolParameterSchema {
  return isRecord(obj) && 'type' in obj;
}

/**
 * Adds the `wait_for_previous` parameter to object-shaped tool schemas.
 * This allows the model to explicitly control parallel vs sequential execution.
 */
export function addWaitForPreviousParameter(schema: unknown): unknown {
  if (!isParameterSchema(schema) || schema.type !== 'object') {
    return schema;
  }

  const props = schema.properties;
  let propertiesObj: Record<string, unknown> = {};

  if (props !== undefined) {
    if (!isRecord(props)) {
      // properties exists but is not an object, so it's a malformed schema.
      return schema;
    }
    propertiesObj = props;
  }

  return {
    ...schema,
    properties: {
      ...propertiesObj,
      wait_for_previous: {
        type: 'boolean',
        description:
          'Set to true to wait for all previously requested tools in this turn to complete before starting. Set to false (or omit) to run in parallel. Use true when this tool depends on the output of previous tools.',
      },
    },
  };
}
