/**
 * @license
 * Copyright 2026 Google LLC
 * SPDX-License-Identifier: Apache-2.0
 */

import * as fs from 'node:fs/promises';
import * as path from 'node:path';
import { Storage } from '../config/storage.js';
import { debugLogger } from '../utils/debugLogger.js';
import { getErrorMessage, isNodeError } from '../utils/errors.js';

export interface AcknowledgedAgentsMap {
  // Project Path -> Agent Name -> Agent Hash
  [projectPath: string]: {
    [agentName: string]: string;
  };
}

function isAcknowledgedAgentsMap(
  value: unknown,
): value is AcknowledgedAgentsMap {
  return typeof value === 'object' && value !== null;
}

async function loadAcknowledgedAgentsFromDisk(
  filePath: string,
): Promise<AcknowledgedAgentsMap> {
  try {
    const content = await fs.readFile(filePath, 'utf-8');
    const acknowledgedAgents: unknown = JSON.parse(content);
    return isAcknowledgedAgentsMap(acknowledgedAgents)
      ? acknowledgedAgents
      : {};
  } catch (error: unknown) {
    if (!isNodeError(error) || error.code !== 'ENOENT') {
      debugLogger.error(
        'Failed to load acknowledged agents:',
        getErrorMessage(error),
      );
    }
    return {};
  }
}

async function saveAcknowledgedAgentsToDisk(
  filePath: string,
  acknowledgedAgents: AcknowledgedAgentsMap,
): Promise<void> {
  try {
    const dir = path.dirname(filePath);
    await fs.mkdir(dir, { recursive: true });
    await fs.writeFile(
      filePath,
      JSON.stringify(acknowledgedAgents, null, 2),
      'utf-8',
    );
  } catch (error) {
    debugLogger.error(
      'Failed to save acknowledged agents:',
      getErrorMessage(error),
    );
  }
}

export class AcknowledgedAgentsService {
  private acknowledgedAgents: AcknowledgedAgentsMap = {};
  private loaded = false;

  async load(): Promise<void> {
    if (this.loaded) return;

    const filePath = Storage.getAcknowledgedAgentsPath();
    this.acknowledgedAgents = await loadAcknowledgedAgentsFromDisk(filePath);
    this.loaded = true;
  }

  async save(): Promise<void> {
    const filePath = Storage.getAcknowledgedAgentsPath();
    await saveAcknowledgedAgentsToDisk(filePath, this.acknowledgedAgents);
  }

  async isAcknowledged(
    projectPath: string,
    agentName: string,
    hash: string,
  ): Promise<boolean> {
    await this.load();
    const projectAgents = this.acknowledgedAgents[projectPath];
    if (!projectAgents) return false;
    return projectAgents[agentName] === hash;
  }

  async acknowledge(
    projectPath: string,
    agentName: string,
    hash: string,
  ): Promise<void> {
    await this.load();
    if (!this.acknowledgedAgents[projectPath]) {
      this.acknowledgedAgents[projectPath] = {};
    }
    this.acknowledgedAgents[projectPath][agentName] = hash;
    await this.save();
  }
}
