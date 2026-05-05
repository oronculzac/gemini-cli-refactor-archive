/**
 * @license
 * Copyright 2025 Google LLC
 * SPDX-License-Identifier: Apache-2.0
 */

/**
 * Minimal structural skill shape required by ActivateSkillTool.
 */
export interface ActivateSkillLike {
  name: string;
  description: string;
  location: string;
  body: string;
  isBuiltin?: boolean;
}

export interface ActivateSkillManagerLike {
  getSkills(): ActivateSkillLike[];
  getSkill(name: string): ActivateSkillLike | null;
  activateSkill(name: string): void;
}

export interface ActivateSkillWorkspaceContextLike {
  addDirectory(directory: string): void;
}

export interface ActivateSkillConfig {
  getSkillManager(): ActivateSkillManagerLike;
  getWorkspaceContext(): ActivateSkillWorkspaceContextLike;
}
