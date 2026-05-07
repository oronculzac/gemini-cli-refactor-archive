# Session Handoff

Preferred compact entrypoint for the next session:

- [CURRENT_SLICE.md](/home/tehbobas/Documents/dev/Codex/gem-cli/docs/process/CURRENT_SLICE.md)

Previous handoff:

- [SESSION_HANDOFF_2026-05-07_SAFE_JSON_STRINGIFY_CONFIG.md](/home/tehbobas/Documents/dev/Codex/gem-cli/docs/process/SESSION_HANDOFF_2026-05-07_SAFE_JSON_STRINGIFY_CONFIG.md)

## Current Slice

- branch: `codex/refactor/main`
- active product repair slice: break the
  `config/config.ts + telemetry/telemetryAttributes.ts` cycle by replacing the
  concrete `Config` type import with a local telemetry attributes contract.
- writable scope:
  - `packages/core/src/telemetry/telemetryAttributes.ts`
  - `packages/core/src/telemetry/telemetryAttributes.test.ts`
  - `docs/process/SESSION_HANDOFF_2026-05-07_TELEMETRY_ATTRIBUTES_CONFIG.md`
  - `docs/process/ACTIVE_SLICE_SCOPE.json`
  - `docs/process/CURRENT_SLICE.md`
  - `docs/process/GIT_PREFLIGHT.md`
  - `docs/process/NEXT_SESSION_PROMPT.md`
- discard criteria:
  - focused telemetryAttributes tests fail
  - touched package build fails
  - targeted eslint fails
  - live madge still shows `config/config.ts + telemetry/telemetryAttributes.ts`
    in a cycle
  - the slice changes telemetry attribute keys or values, user account lookup,
    installation id lookup, runtime-hub exports, auth, policy, trust, sandbox,
    MCP, or routing behavior

## Candidate Analysis

Clean tree after `87ae6b8cc` reports
`60 new circular import cycle(s) detected beyond baseline` from
`npm run autoresearch:eval:circular`.

Candidate:

- `config/config.ts + telemetry/telemetryAttributes.ts`: live madge target check
  returned
  `{"target":"config/config.ts + telemetry/telemetryAttributes.ts","matchingCount":1,"sample":[["config/config.ts","agents/registry.ts","agents/generalist-agent.ts","config/agent-loop-context.ts","confirmation-bus/message-bus.ts","policy/policy-engine.ts","safety/checker-runner.ts","safety/registry.ts","safety/conseca/conseca.ts","telemetry/conseca-logger.ts","telemetry/clearcut-logger/clearcut-logger.ts","telemetry/billingEvents.ts","telemetry/telemetryAttributes.ts"]]}`

Cause:

- `telemetry/telemetryAttributes.ts` imports concrete `Config` only to read
  `getSessionId`, `isInteractive`, `getContentGeneratorConfig`, and
  `getExperiments`.
- A local structural contract should keep the helper behavior unchanged while
  removing the `telemetryAttributes.ts -> config/config.ts` type edge.

## Fix Plan

1. In `packages/core/src/telemetry/telemetryAttributes.ts`, replace
   `import type { Config } from '../config/config.js';` with an exported local
   `TelemetryAttributesConfig` interface that includes only the methods used by
   this module.
2. Update `getOptionalCommonAttributes` and `getCommonAttributes` to accept
   `TelemetryAttributesConfig`.
3. Update `telemetryAttributes.test.ts` to use the new local contract and keep
   experiment id fixtures aligned with the real numeric experiment id shape.
4. Validate with focused telemetryAttributes tests, package build, targeted
   eslint, `npm run autoresearch:eval:circular`, and live madge zero-match
   evidence for `config/config.ts + telemetry/telemetryAttributes.ts`.

## What Changed

- Committed the safeJsonStringify config-edge slice as `87ae6b8cc`.
- Reranked from a clean tree and selected this single stale Config type edge
  because the higher-count GeneralistAgent, subagent-tool, MessageBus, routing,
  MCP manager, and edit/write tool seams all have broader runtime surface.
- Replaced the concrete `Config` type import in
  `packages/core/src/telemetry/telemetryAttributes.ts` with an exported
  `TelemetryAttributesConfig` structural contract.
- Updated `telemetryAttributes.test.ts` to use the new contract and numeric
  experiment id fixtures.

## Validation

- validated for current telemetryAttributes config slice:
  - focused test command/result:
    `npm --workspace @google/gemini-cli-core exec -- vitest run src/telemetry/telemetryAttributes.test.ts --coverage.enabled=false`
    passed (`3` passed).
  - touched package build command/result:
    `npm --workspace @google/gemini-cli-core run build` passed.
  - targeted eslint command/result:
    `npm --workspace @google/gemini-cli-core exec -- eslint src/telemetry/telemetryAttributes.ts src/telemetry/telemetryAttributes.test.ts --max-warnings 0`
    passed.
  - circular advisory command/result: `npm run autoresearch:eval:circular`
    exited 1 with `59 new circular import cycle(s) detected beyond baseline`.
  - helper-name circular evidence: live madge helper check returned
    `{"target":"telemetry/telemetryAttributes.ts","cycleCount":75,"matchingCount":0,"matchingCycles":[]}`.
  - target-cycle circular zero-match evidence: live madge target check returned
    `{"target":"config/config.ts + telemetry/telemetryAttributes.ts","cycleCount":75,"matchingCount":0,"matchingCycles":[]}`.

## Outcome

- decision: close this slice.
- rationale: this is a bounded cleanup with one direct stale type edge and a
  direct focused test; no intended runtime behavior change beyond narrowing the
  accepted config shape.

## Open Issues

- Do not retry the narrow GeneralistAgent type-only slice. A real fix there
  needs a wider prompt ownership plan around `core/prompts.ts`,
  `prompts/promptProvider.ts`, and `config/agent-loop-context.ts`.
- Do not start a narrow `agents/subagent-tool.ts` type-only slice. The current
  cycle evidence shows broad paths through wrapper/browser/scheduler code, so
  that seam needs its own design before implementation.
- Do not start a narrow `AgentLoopContext.messageBus` structural type slice. The
  current paths pass `context.messageBus` into many APIs typed as concrete
  `MessageBus`, so that seam needs design work before implementation.
- Keep routing model-resolution, MCP manager, `EditTool`, and `WriteFileTool`
  seams as later candidates; they have more runtime surface than this
  telemetryAttributes stale-type slice.

## Next Step

- This slice is closed. Commit it, then rerank the next candidate from the clean
  tree using
  [SESSION_BOOTSTRAP_PROMPT.md](/home/tehbobas/Documents/dev/Codex/gem-cli/docs/process/SESSION_BOOTSTRAP_PROMPT.md).
