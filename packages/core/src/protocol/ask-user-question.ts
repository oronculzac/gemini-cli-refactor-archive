/**
 * @license
 * Copyright 2026 Google LLC
 * SPDX-License-Identifier: Apache-2.0
 */

export interface QuestionOption {
  label: string;
  description: string;
}

export enum QuestionType {
  CHOICE = 'choice',
  TEXT = 'text',
  YESNO = 'yesno',
}

export interface Question {
  question: string;
  header: string;
  /** Question type: 'choice' renders selectable options, 'text' renders free-form input, 'yesno' renders a binary Yes/No choice. */
  type: QuestionType;
  /** Selectable choices. REQUIRED when type='choice'. IGNORED for 'text' and 'yesno'. */
  options?: QuestionOption[];
  /** Allow multiple selections. Only applies when type='choice'. */
  multiSelect?: boolean;
  /** Placeholder hint text. For type='text', shown in the input field. For type='choice', shown in the "Other" custom input. */
  placeholder?: string;
  /** Allow the question to consume more vertical space instead of being strictly capped. */
  unconstrainedHeight?: boolean;
}
