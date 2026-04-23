/**
 * @license
 * Copyright 2025 Google LLC
 * SPDX-License-Identifier: Apache-2.0
 */

import type {
  CountTokensResponse,
  GenerateContentParameters,
  GenerateContentResponse,
  CountTokensParameters,
  EmbedContentResponse,
  EmbedContentParameters,
} from '@google/genai';
import { appendFileSync } from 'node:fs';
import type { ContentGenerator } from './contentGenerator.js';
import type { FakeResponse } from './fakeContentGenerator.js';
import type { UserTierId } from '../code_assist/types.js';
import { safeJsonStringify } from '../utils/safeJsonStringify.js';
import type { LlmRole } from '../telemetry/types.js';

type RecordedResponse = {
  method: FakeResponse['method'];
  response: unknown;
};

type RecordedGenerateContentResponse = Pick<
  GenerateContentResponse,
  'candidates' | 'usageMetadata'
>;

function appendRecordedResponse(
  filePath: string,
  recordedResponse: RecordedResponse,
): void {
  appendFileSync(filePath, `${safeJsonStringify(recordedResponse)}\n`);
}

function snapshotGenerateContentResponse(
  response: GenerateContentResponse,
): RecordedGenerateContentResponse {
  return {
    candidates: response.candidates,
    usageMetadata: response.usageMetadata,
  };
}

// A ContentGenerator that wraps another content generator and records all the
// responses, with the ability to write them out to a file. These files are
// intended to be consumed later on by a FakeContentGenerator, given the
// `--fake-responses` CLI argument.
//
// Note that only the "interesting" bits of the responses are actually kept.
export class RecordingContentGenerator implements ContentGenerator {
  constructor(
    private readonly realGenerator: ContentGenerator,
    private readonly filePath: string,
  ) {}

  get userTier(): UserTierId | undefined {
    return this.realGenerator.userTier;
  }

  get userTierName(): string | undefined {
    return this.realGenerator.userTierName;
  }

  async generateContent(
    request: GenerateContentParameters,
    userPromptId: string,
    role: LlmRole,
  ): Promise<GenerateContentResponse> {
    const response = await this.realGenerator.generateContent(
      request,
      userPromptId,
      role,
    );
    appendRecordedResponse(this.filePath, {
      method: 'generateContent',
      response: snapshotGenerateContentResponse(response),
    });
    return response;
  }

  async generateContentStream(
    request: GenerateContentParameters,
    userPromptId: string,
    role: LlmRole,
  ): Promise<AsyncGenerator<GenerateContentResponse>> {
    const recordedResponses: RecordedGenerateContentResponse[] = [];

    const realResponses = await this.realGenerator.generateContentStream(
      request,
      userPromptId,
      role,
    );

    async function* stream(filePath: string) {
      for await (const response of realResponses) {
        recordedResponses.push(snapshotGenerateContentResponse(response));
        yield response;
      }
      appendRecordedResponse(filePath, {
        method: 'generateContentStream',
        response: recordedResponses,
      });
    }

    return Promise.resolve(stream(this.filePath));
  }

  async countTokens(
    request: CountTokensParameters,
  ): Promise<CountTokensResponse> {
    const response = await this.realGenerator.countTokens(request);
    appendRecordedResponse(this.filePath, {
      method: 'countTokens',
      response: {
        totalTokens: response.totalTokens,
        cachedContentTokenCount: response.cachedContentTokenCount,
      },
    });
    return response;
  }

  async embedContent(
    request: EmbedContentParameters,
  ): Promise<EmbedContentResponse> {
    const response = await this.realGenerator.embedContent(request);

    appendRecordedResponse(this.filePath, {
      method: 'embedContent',
      response: {
        embeddings: response.embeddings,
        metadata: response.metadata,
      },
    });
    return response;
  }
}
