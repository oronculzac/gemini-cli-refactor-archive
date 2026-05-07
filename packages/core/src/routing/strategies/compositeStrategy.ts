/**
 * @license
 * Copyright 2025 Google LLC
 * SPDX-License-Identifier: Apache-2.0
 */

import type { BaseLlmClient } from '../../core/baseLlmClient.js';
import type { LocalLiteRtLmClient } from '../../core/localLiteRtLmClient.js';
import type { RoutingConfig } from '../routing-config.js';
import { debugLogger } from '../../utils/debugLogger.js';
import { coreEvents } from '../../utils/events.js';
import type {
  RoutingContext,
  RoutingDecision,
  RoutingStrategy,
  TerminalStrategy,
} from '../routingStrategy.js';
import { finalizeCompositeDecision } from './compositeStrategyHelpers.js';

function splitStrategies(
  strategies: [...RoutingStrategy[], TerminalStrategy],
): {
  nonTerminalStrategies: RoutingStrategy[];
  terminalStrategy: TerminalStrategy;
} {
  const nonTerminalStrategies = strategies.slice(0, -1) as RoutingStrategy[];
  // eslint-disable-next-line @typescript-eslint/no-unsafe-type-assertion
  const terminalStrategy = strategies[
    strategies.length - 1
  ] as TerminalStrategy;

  return {
    nonTerminalStrategies,
    terminalStrategy,
  };
}

async function routeNonTerminalStrategies(
  strategies: RoutingStrategy[],
  context: RoutingContext,
  config: RoutingConfig,
  baseLlmClient: BaseLlmClient,
  localLiteRtLmClient: LocalLiteRtLmClient,
): Promise<RoutingDecision | null> {
  for (const strategy of strategies) {
    try {
      const decision = await strategy.route(
        context,
        config,
        baseLlmClient,
        localLiteRtLmClient,
      );
      if (decision) {
        return decision;
      }
    } catch (error) {
      debugLogger.warn(
        `[Routing] Strategy '${strategy.name}' failed. Continuing to next strategy. Error:`,
        error,
      );
    }
  }

  return null;
}

/**
 * A strategy that attempts a list of child strategies in order (Chain of Responsibility).
 */
export class CompositeStrategy implements TerminalStrategy {
  readonly name: string;

  private strategies: [...RoutingStrategy[], TerminalStrategy];

  /**
   * Initializes the CompositeStrategy.
   * @param strategies The strategies to try, in order of priority. The last strategy must be terminal.
   * @param name The name of this composite configuration (e.g., 'router' or 'composite').
   */
  constructor(
    strategies: [...RoutingStrategy[], TerminalStrategy],
    name: string = 'composite',
  ) {
    this.strategies = strategies;
    this.name = name;
  }

  async route(
    context: RoutingContext,
    config: RoutingConfig,
    baseLlmClient: BaseLlmClient,
    localLiteRtLmClient: LocalLiteRtLmClient,
  ): Promise<RoutingDecision> {
    const startTime = performance.now();
    const { nonTerminalStrategies, terminalStrategy } = splitStrategies(
      this.strategies,
    );

    const decision = await routeNonTerminalStrategies(
      nonTerminalStrategies,
      context,
      config,
      baseLlmClient,
      localLiteRtLmClient,
    );
    if (decision) {
      return finalizeCompositeDecision(
        decision,
        this.name,
        performance.now() - startTime,
      );
    }

    // If no other strategy matched, execute the terminal strategy.
    try {
      const decision = await terminalStrategy.route(
        context,
        config,
        baseLlmClient,
        localLiteRtLmClient,
      );

      return finalizeCompositeDecision(
        decision,
        this.name,
        performance.now() - startTime,
      );
    } catch (error) {
      coreEvents.emitFeedback(
        'error',
        `[Routing] Critical Error: Terminal strategy '${terminalStrategy.name}' failed. Routing cannot proceed. Error:`,
        error,
      );
      throw error;
    }
  }
}
