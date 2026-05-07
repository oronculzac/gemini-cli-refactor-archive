# Session Handoff

Preferred compact entrypoint for the next session:

- [CURRENT_SLICE.md](/home/tehbobas/Documents/dev/Codex/gem-cli/docs/process/CURRENT_SLICE.md)

Previous handoff:

- [SESSION_HANDOFF_2026-05-07_CODE_ASSIST_SETUP_CONFIG.md](/home/tehbobas/Documents/dev/Codex/gem-cli/docs/process/SESSION_HANDOFF_2026-05-07_CODE_ASSIST_SETUP_CONFIG.md)

## Current Slice

- branch: `codex/refactor/main`
- active product slice: replace the
  `config/config.ts -> routing/modelRouterService.ts` cycle surface with a
  routing-local config contract
- writable scope:
  - `packages/core/src/routing/routing-config.ts`
  - `packages/core/src/routing/routingStrategy.ts`
  - `packages/core/src/routing/modelRouterService.ts`
  - `packages/core/src/routing/modelRouterService.test.ts`
  - `packages/core/src/routing/strategies/approvalModeStrategy.ts`
  - `packages/core/src/routing/strategies/approvalModeStrategy.test.ts`
  - `packages/core/src/routing/strategies/classifierStrategy.ts`
  - `packages/core/src/routing/strategies/classifierStrategy.test.ts`
  - `packages/core/src/routing/strategies/compositeStrategy.ts`
  - `packages/core/src/routing/strategies/compositeStrategy.test.ts`
  - `packages/core/src/routing/strategies/defaultStrategy.ts`
  - `packages/core/src/routing/strategies/defaultStrategy.test.ts`
  - `packages/core/src/routing/strategies/fallbackStrategy.ts`
  - `packages/core/src/routing/strategies/fallbackStrategy.test.ts`
  - `packages/core/src/routing/strategies/gemmaClassifierStrategy.ts`
  - `packages/core/src/routing/strategies/gemmaClassifierStrategy.test.ts`
  - `packages/core/src/routing/strategies/numericalClassifierStrategy.ts`
  - `packages/core/src/routing/strategies/numericalClassifierStrategy.test.ts`
  - `packages/core/src/routing/strategies/overrideStrategy.ts`
  - `packages/core/src/routing/strategies/overrideStrategy.test.ts`
  - `docs/process/SESSION_HANDOFF_2026-05-07_ROUTING_CONFIG_CONTRACT.md`
  - `docs/process/ACTIVE_SLICE_SCOPE.json`
  - `docs/process/CURRENT_SLICE.md`
  - `docs/process/GIT_PREFLIGHT.md`
  - `docs/process/NEXT_SESSION_PROMPT.md`
- discard criteria:
  - `config/config.ts + routing/modelRouterService.ts` still has nonzero
    matching cycles after the edit
  - focused routing tests fail
  - touched package build or targeted eslint fails
  - the slice changes routing strategy order, model-selection behavior,
    classifier prompts, approval-mode behavior, fallback behavior, telemetry
    payload fields, or model-resolution helpers
  - the slice widens into Generalist/registry, auth providers, browser/MCP,
    policy/safety, tool execution, or `config/config.ts`

## Candidate Analysis

- Clean rerank after commit `aae0c7d0d` reports 71 live source cycles.
- Probe results:
  - `config/config.ts + agents/subagent-tool.ts`: `matchingCount: 14`, higher
    payoff but broad runtime seam through `AgentLoopContext`, wrapper dispatch,
    browser invocation, local/remote agent execution, message bus, injection
    hints, and trace metadata.
  - `config/config.ts + routing/modelRouterService.ts`: `matchingCount: 9`, best
    next slice because it is contained in routing and can plausibly be a
    type/contract extraction.
  - `core/client.ts + context/chatCompressionService.ts`: `matchingCount: 11`,
    prompt/core-client cluster and riskier.
  - `config/agent-loop-context.ts + confirmation-bus/message-bus.ts`:
    `matchingCount: 7`, crosses policy/safety/message-bus behavior.
  - `config/config.ts + tools/edit.ts`: `matchingCount: 3`, lower payoff and
    edit behavior is sensitive.
  - `browserAgentFactory.ts + analyzeScreenshot.ts`: `matchingCount: 3`, better
    saved for future browser/MCP extension extraction.
- `routing/modelRouterService.ts` and the routing strategies currently use the
  concrete `Config` type. The likely fix is a routing-local contract leaf, for
  example `packages/core/src/routing/routing-config.ts`, plus routing interface
  and strategy type retargeting.

## Next Step

- Start this routing config contract slice. First run the focused routing test
  baseline, then extract a routing-local config contract and retarget only
  routing type imports. Preserve routing behavior exactly.

## Rerank Evidence

- probe command/result:
  `npm run docs:rerank-circular -- --target config/config.ts+agents/subagent-tool.ts --target config/config.ts+routing/modelRouterService.ts --target agents/browser/browserAgentFactory.ts+agents/browser/analyzeScreenshot.ts --target config/config.ts+tools/edit.ts --target config/agent-loop-context.ts+confirmation-bus/message-bus.ts --target core/client.ts+context/chatCompressionService.ts --top 12`
  returned
  `{"target":"config/config.ts + routing/modelRouterService.ts","matchingCount":9}`.

## Validation

- pending for current RoutingConfigContract handoff.

## What Changed

- Pending.

## Outcome

- Pending.

## Open Issues

- Do not retry the narrow GeneralistAgent type-only slice or the lazy dynamic
  import registry slice; both left target matches nonzero.
- Treat `agents/subagent-tool.ts` as a later, separate runtime seam. It has
  higher payoff but crosses too much execution behavior for this next slice.
- Keep this routing slice contract-only. Do not refactor strategy logic,
  prompts, model aliases, telemetry semantics, auth, browser/MCP, policy/safety,
  or `config/config.ts`.
