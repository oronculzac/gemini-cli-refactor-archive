/**
 * @license
 * Copyright 2026 Google LLC
 * SPDX-License-Identifier: Apache-2.0
 */

export function buildToolInvocationJson<TParams extends object>(
  params: TParams,
) {
  return {
    params,
  };
}

export function buildDeclarativeToolJson({
  name,
  displayName,
  description,
  kind,
  parameterSchema,
}: {
  name: string;
  displayName: string;
  description: string;
  kind: unknown;
  parameterSchema: unknown;
}) {
  return {
    name,
    displayName,
    description,
    kind,
    parameterSchema,
  };
}
