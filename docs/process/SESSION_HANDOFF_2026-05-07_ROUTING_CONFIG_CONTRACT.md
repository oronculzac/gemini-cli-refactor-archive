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

- This routing config contract seam has passed target zero-match validation.
  Stage the product files and touched `docs/process/*` files, then run
  `npm run docs:pre-commit-slice -- --staged --handoff docs/process/SESSION_HANDOFF_2026-05-07_ROUTING_CONFIG_CONTRACT.md`
  before commit.

## Rerank Evidence

- probe command/result:
  `npm run docs:rerank-circular -- --target config/config.ts+agents/subagent-tool.ts --target config/config.ts+routing/modelRouterService.ts --target agents/browser/browserAgentFactory.ts+agents/browser/analyzeScreenshot.ts --target config/config.ts+tools/edit.ts --target config/agent-loop-context.ts+confirmation-bus/message-bus.ts --target core/client.ts+context/chatCompressionService.ts --top 12`
  returned
  `{"target":"config/config.ts + routing/modelRouterService.ts","matchingCount":9}`.

## Validation

- validated for current RoutingConfigContract handoff:
  - focused test command/result:
    `npm --workspace @google/gemini-cli-core exec -- vitest run src/routing/modelRouterService.test.ts src/routing/strategies/approvalModeStrategy.test.ts src/routing/strategies/classifierStrategy.test.ts src/routing/strategies/compositeStrategy.test.ts src/routing/strategies/defaultStrategy.test.ts src/routing/strategies/fallbackStrategy.test.ts src/routing/strategies/gemmaClassifierStrategy.test.ts src/routing/strategies/numericalClassifierStrategy.test.ts src/routing/strategies/overrideStrategy.test.ts --coverage.enabled=false`
    passed with 81 tests.
  - touched package build command/result:
    `npm run build --workspace @google/gemini-cli-core` passed.
  - targeted eslint command/result:
    `npm --workspace @google/gemini-cli-core exec -- eslint src/routing/modelRouterService.ts src/routing/modelRouterService.test.ts src/routing/routing-config.ts src/routing/routingStrategy.ts src/routing/strategies/approvalModeStrategy.ts src/routing/strategies/approvalModeStrategy.test.ts src/routing/strategies/classifierStrategy.ts src/routing/strategies/classifierStrategy.test.ts src/routing/strategies/compositeStrategy.ts src/routing/strategies/compositeStrategy.test.ts src/routing/strategies/defaultStrategy.ts src/routing/strategies/defaultStrategy.test.ts src/routing/strategies/fallbackStrategy.ts src/routing/strategies/fallbackStrategy.test.ts src/routing/strategies/gemmaClassifierStrategy.ts src/routing/strategies/gemmaClassifierStrategy.test.ts src/routing/strategies/numericalClassifierStrategy.ts src/routing/strategies/numericalClassifierStrategy.test.ts src/routing/strategies/overrideStrategy.ts src/routing/strategies/overrideStrategy.test.ts --max-warnings 0`
    passed.
  - circular advisory command/result: `npm run autoresearch:eval:circular`
    exited 1 with `54 new circular import cycle(s) detected beyond baseline`.
  - target rerank command/result:
    `npm run docs:rerank-circular -- --target config/config.ts+routing/modelRouterService.ts --target routing/routing-config.ts --top 8`
    returned
    `{"target":"config/config.ts + routing/modelRouterService.ts","matchingCount":0,"matchingCycles":[]}`
    and
    `{"target":"routing/routing-config.ts","matchingCount":0,"matchingCycles":[]}`.
  - live madge helper check returned
    `{"target":"routing/routing-config.ts","matchingCount":0,"matchingCycles":[]}`.

## What Changed

- Added `packages/core/src/routing/routing-config.ts` as a routing-local config
  contract.
- Retargeted routing strategy interfaces and routing strategy implementations
  from concrete `Config` type imports to `RoutingConfig`.
- Updated focused routing tests to use `RoutingConfig` test doubles instead of
  the concrete `Config` class where the tests only need routing behavior.
- Kept routing strategy order, model-selection logic, classifier prompts,
  approval-mode behavior, fallback behavior, telemetry event construction, and
  model-resolution helpers unchanged.
- Restored the unrelated repeated `packages/core/src/agents/generalist-agent.ts`
  type-only edit because it again failed zero-match validation and was outside
  this routing scope.

## Outcome

- decision: this slice is validated as successful for target-cycle reduction on
  the routing/config edge.
- rationale: target-cycle evidence is zero-match while focused routing tests,
  build, and eslint are clean.
- friction: downstream `logModelRouting(...)` and
  `selectModelForAvailability(...)` still accept the concrete `Config` type.
  This slice keeps those compatibility casts local and documented rather than
  widening into telemetry or availability APIs.
- friction: a separate agent retried the blocked GeneralistAgent seam in the
  same worktree; that edit was discarded before validating this routing slice.

## Open Issues

- Do not retry the narrow GeneralistAgent type-only slice or the lazy dynamic
  import registry slice; both left target matches nonzero.
- Treat `agents/subagent-tool.ts` as a later, separate runtime seam. It has
  higher payoff but crosses too much execution behavior for this next slice.
- Keep this routing slice contract-only. Do not refactor strategy logic,
  prompts, model aliases, telemetry semantics, auth, browser/MCP, policy/safety,
  or `config/config.ts`.
