/**
 * @license
 * Copyright 2026 Google LLC
 * SPDX-License-Identifier: Apache-2.0
 */
import { ToolConfirmationOutcome } from '../protocol/tool-confirmation-outcome.js';

export enum ToolCallDecision {
  ACCEPT = 'accept',
  REJECT = 'reject',
  MODIFY = 'modify',
  AUTO_ACCEPT = 'auto_accept',
}

const OUTCOME_TO_DECISION: Partial<
  Record<ToolConfirmationOutcome, ToolCallDecision>
> = {
  [ToolConfirmationOutcome.ProceedOnce]: ToolCallDecision.ACCEPT,
  [ToolConfirmationOutcome.ProceedAlways]: ToolCallDecision.AUTO_ACCEPT,
  [ToolConfirmationOutcome.ProceedAlwaysServer]: ToolCallDecision.AUTO_ACCEPT,
  [ToolConfirmationOutcome.ProceedAlwaysTool]: ToolCallDecision.AUTO_ACCEPT,
  [ToolConfirmationOutcome.ModifyWithEditor]: ToolCallDecision.MODIFY,
  [ToolConfirmationOutcome.Cancel]: ToolCallDecision.REJECT,
};

export function getDecisionFromOutcome(
  outcome: ToolConfirmationOutcome,
): ToolCallDecision {
  return OUTCOME_TO_DECISION[outcome] ?? ToolCallDecision.REJECT;
}
