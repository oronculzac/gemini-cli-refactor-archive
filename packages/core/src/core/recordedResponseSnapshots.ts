/**
 * @license
 * Copyright 2025 Google LLC
 * SPDX-License-Identifier: Apache-2.0
 */

import type {
  CountTokensResponse,
  EmbedContentResponse,
  GenerateContentResponse,
} from '@google/genai';
import { safeJsonStringify } from '../utils/safeJsonStringify.js';
import type { FakeResponse } from './fakeContentGenerator.js';

export type RecordedResponse = {
  method: FakeResponse['method'];
  response: unknown;
};

export type RecordedGenerateContentResponse = Pick<
  GenerateContentResponse,
  'candidates' | 'usageMetadata'
>;

type RecordedCountTokensResponse = Pick<
  CountTokensResponse,
  'totalTokens' | 'cachedContentTokenCount'
>;

type RecordedEmbedContentResponse = Pick<
  EmbedContentResponse,
  'embeddings' | 'metadata'
>;

export function serializeRecordedResponse(
  recordedResponse: RecordedResponse,
): string {
  return `${safeJsonStringify(recordedResponse)}\n`;
}

export function snapshotGenerateContentResponse(
  response: GenerateContentResponse,
): RecordedGenerateContentResponse {
  return {
    candidates: response.candidates,
    usageMetadata: response.usageMetadata,
  };
}

export function snapshotCountTokensResponse(
  response: CountTokensResponse,
): RecordedCountTokensResponse {
  return {
    totalTokens: response.totalTokens,
    cachedContentTokenCount: response.cachedContentTokenCount,
  };
}

export function snapshotEmbedContentResponse(
  response: EmbedContentResponse,
): RecordedEmbedContentResponse {
  return {
    embeddings: response.embeddings,
    metadata: response.metadata,
  };
}
