/**
 * @license
 * Copyright 2026 Google LLC
 * SPDX-License-Identifier: Apache-2.0
 */

import { ApprovalMode } from '../protocol/approval-mode.js';

function getPlanModeExitPrefix(isManual: boolean): string {
  return isManual ? 'User has manually exited Plan Mode.' : 'Plan approved.';
}

const APPROVAL_MODE_DESCRIPTIONS: Record<ApprovalMode, string> = {
  [ApprovalMode.AUTO_EDIT]:
    'Auto-Edit mode (edits will be applied automatically)',
  [ApprovalMode.DEFAULT]: 'Default mode (edits will require confirmation)',
  [ApprovalMode.PLAN]: 'Plan mode (read-only planning)',
  [ApprovalMode.YOLO]: 'YOLO mode (all tool calls auto-approved)',
};

/**
 * Returns a human-readable description for an approval mode.
 */
export function getApprovalModeDescription(mode: ApprovalMode): string {
  return APPROVAL_MODE_DESCRIPTIONS[mode];
}

/**
 * Generates a consistent message for plan mode transitions.
 */
export function getPlanModeExitMessage(
  newMode: ApprovalMode,
  isManual: boolean = false,
): string {
  const description = getApprovalModeDescription(newMode);
  return `${getPlanModeExitPrefix(isManual)} Switching to ${description}.`;
}
