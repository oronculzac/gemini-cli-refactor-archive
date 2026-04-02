/**
 * @license
 * Copyright 2025 Google LLC
 * SPDX-License-Identifier: Apache-2.0
 */

import { SchemaValidator } from '../utils/schemaValidator.js';

export function validateDeclarativeToolParams<TParams extends object>(
  schema: unknown,
  params: TParams,
  validateToolParamValues: (params: TParams) => string | null,
): string | null {
  const errors = SchemaValidator.validate(schema, params);
  if (errors) {
    return errors;
  }
  return validateToolParamValues(params);
}
