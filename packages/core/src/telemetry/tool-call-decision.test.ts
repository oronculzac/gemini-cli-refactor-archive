/**
 * @license
 * Copyright 2026 Google LLC
 * SPDX-License-Identifier: Apache-2.0
 */

import { describe, expect, it } from 'vitest';
import { ToolConfirmationOutcome } from '../protocol/tool-confirmation-outcome.js';
import {
  getDecisionFromOutcome,
  ToolCallDecision,
} from './tool-call-decision.js';

describe('getDecisionFromOutcome', () => {
  it.each([
    [ToolConfirmationOutcome.ProceedOnce, ToolCallDecision.ACCEPT],
    [ToolConfirmationOutcome.ProceedAlways, ToolCallDecision.AUTO_ACCEPT],
    [ToolConfirmationOutcome.ProceedAlwaysServer, ToolCallDecision.AUTO_ACCEPT],
    [ToolConfirmationOutcome.ProceedAlwaysTool, ToolCallDecision.AUTO_ACCEPT],
    [ToolConfirmationOutcome.ModifyWithEditor, ToolCallDecision.MODIFY],
    [ToolConfirmationOutcome.Cancel, ToolCallDecision.REJECT],
    [ToolConfirmationOutcome.ProceedAlwaysAndSave, ToolCallDecision.REJECT],
  ])('maps %s to %s', (outcome, decision) => {
    expect(getDecisionFromOutcome(outcome)).toBe(decision);
  });
});
