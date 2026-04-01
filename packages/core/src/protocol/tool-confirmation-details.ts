/**
 * @license
 * Copyright 2026 Google LLC
 * SPDX-License-Identifier: Apache-2.0
 */

import type { SandboxPermissions } from './sandbox-permissions.js';
import type { ToolConfirmationOutcome } from './tool-confirmation-outcome.js';
import type { ToolCallConfirmationDetailsCore } from './tool-confirmation-details-core.js';

export type {
  ToolAskUserConfirmationDetails,
  ToolCallConfirmationDetailsCore,
  ToolEditConfirmationDetails,
  ToolExecuteConfirmationDetails,
  ToolExitPlanModeConfirmationDetails,
  ToolInfoConfirmationDetails,
  ToolMcpConfirmationDetails,
} from './tool-confirmation-details-core.js';

export interface ToolSandboxExpansionConfirmationDetails {
  type: 'sandbox_expansion';
  systemMessage?: string;
  title: string;
  command: string;
  rootCommand: string;
  additionalPermissions: SandboxPermissions;
  onConfirm: (outcome: ToolConfirmationOutcome) => Promise<void>;
}

export type ToolCallConfirmationDetails =
  | ToolSandboxExpansionConfirmationDetails
  | ToolCallConfirmationDetailsCore;
