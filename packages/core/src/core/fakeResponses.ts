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

export type FakeResponse =
  | {
      method: 'generateContent';
      response: GenerateContentResponse;
    }
  | {
      method: 'generateContentStream';
      response: GenerateContentResponse[];
    }
  | {
      method: 'countTokens';
      response: CountTokensResponse;
    }
  | {
      method: 'embedContent';
      response: EmbedContentResponse;
    };

export function parseFakeResponses(fileContent: string): FakeResponse[] {
  return (
    fileContent
      .split('\n')
      .filter((line) => line.trim() !== '')
      // eslint-disable-next-line @typescript-eslint/no-unsafe-type-assertion
      .map((line) => JSON.parse(line) as FakeResponse)
  );
}
