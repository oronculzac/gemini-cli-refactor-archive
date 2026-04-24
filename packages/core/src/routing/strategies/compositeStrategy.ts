/**
 * @license
 * Copyright 2025 Google LLC
 * SPDX-License-Identifier: Apache-2.0
 */

import type { Config } from '../../config/config.js';
import type { BaseLlmClient } from '../../core/baseLlmClient.js';
import { debugLogger } from '../../utils/debugLogger.js';
import { coreEvents } from '../../utils/events.js';
import type {
  RoutingContext,
  RoutingDecision,
  RoutingStrategy,
  TerminalStrategy,
} from '../routingStrategy.js';
import type { LocalLiteRtLmClient } from '../../core/localLiteRtLmClient.js';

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
  config: Config,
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
    config: Config,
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
      return this.finalizeDecision(decision, startTime);
    }

    // If no other strategy matched, execute the terminal strategy.
    try {
      const decision = await terminalStrategy.route(
        context,
        config,
        baseLlmClient,
        localLiteRtLmClient,
      );

      return this.finalizeDecision(decision, startTime);
    } catch (error) {
      coreEvents.emitFeedback(
        'error',
        `[Routing] Critical Error: Terminal strategy '${terminalStrategy.name}' failed. Routing cannot proceed. Error:`,
        error,
      );
      throw error;
    }
  }

  /**
   * Helper function to enhance the decision metadata with composite information.
   */
  private finalizeDecision(
    decision: RoutingDecision,
    startTime: number,
  ): RoutingDecision {
    const endTime = performance.now();
    const compositeSource = `${this.name}/${decision.metadata.source}`;

    // Use the child's latency if it's a meaningful (non-zero) value,
    // otherwise use the total time spent in the composite strategy.
    const latency = decision.metadata.latencyMs || endTime - startTime;

    return {
      ...decision,
      metadata: {
        ...decision.metadata,
        source: compositeSource,
        latencyMs: Math.round(latency), // Round to ensure int for telemetry.
      },
    };
  }
}
