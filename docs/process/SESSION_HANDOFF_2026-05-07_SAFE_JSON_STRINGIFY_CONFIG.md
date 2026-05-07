# Session Handoff

Preferred compact entrypoint for the next session:

- [CURRENT_SLICE.md](/home/tehbobas/Documents/dev/Codex/gem-cli/docs/process/CURRENT_SLICE.md)

Previous handoff:

- [SESSION_HANDOFF_2026-05-07_TELEMETRY_TYPES_CONFIG_CONTRACT.md](/home/tehbobas/Documents/dev/Codex/gem-cli/docs/process/SESSION_HANDOFF_2026-05-07_TELEMETRY_TYPES_CONFIG_CONTRACT.md)

## Current Slice

- branch: `codex/refactor/main`
- active product repair slice: break the
  `config/config.ts + utils/safeJsonStringify.ts` cycle by removing the stale
  concrete `Config` type import from `utils/safeJsonStringify.ts`
- writable scope:
  - `packages/core/src/utils/safeJsonStringify.ts`
  - `packages/core/src/utils/safeJsonStringify.test.ts`
  - `docs/process/SESSION_HANDOFF_2026-05-07_SAFE_JSON_STRINGIFY_CONFIG.md`
  - `docs/process/ACTIVE_SLICE_SCOPE.json`
  - `docs/process/CURRENT_SLICE.md`
  - `docs/process/GIT_PREFLIGHT.md`
  - `docs/process/NEXT_SESSION_PROMPT.md`
- discard criteria:
  - focused safeJsonStringify tests fail
  - touched package build fails
  - targeted eslint fails
  - live madge still shows `utils/safeJsonStringify.ts + config/config.ts` in a
    cycle
  - the slice changes JSON output, circular reference replacement, boolean-only
    filtering, runtime-hub exports, auth, policy, trust, sandbox, or MCP
    behavior

## Candidate Analysis

Clean tree after `bbca460c6` reports
`61 new circular import cycle(s) detected beyond baseline` from
`npm run autoresearch:eval:circular`.

Candidate:

- `config/config.ts + utils/safeJsonStringify.ts`: live madge target check
  returned
  `{"target":"config/config.ts + utils/safeJsonStringify.ts","matchingCount":1,"sample":[["config/config.ts","agents/registry.ts","agents/generalist-agent.ts","config/agent-loop-context.ts","confirmation-bus/message-bus.ts","policy/policy-engine.ts","safety/checker-runner.ts","safety/registry.ts","safety/conseca/conseca.ts","telemetry/conseca-logger.ts","telemetry/clearcut-logger/clearcut-logger.ts","utils/safeJsonStringify.ts"]]}`

Cause:

- `utils/safeJsonStringify.ts` imports concrete `Config` only for an unsafe type
  assertion inside `safeJsonStringifyBooleanValuesOnly`.
- That assertion does not narrow at runtime; it behaves like a `value !== null`
  check. Removing the concrete `Config` import should be behavior-neutral and
  break the target edge.

## Fix Plan

1. In `packages/core/src/utils/safeJsonStringify.ts`, remove
   `import type { Config } from '../config/config.js';`.
2. Replace the `value as Config` null check with an equivalent runtime check
   that preserves current behavior.
3. Do not change `safeJsonStringify`, `safeJsonStringifyBooleanValuesOnly`,
   `removeEmptyObjects`, output formatting, or circular replacement behavior.
4. Validate with focused safeJsonStringify tests, package build, targeted
   eslint, `npm run autoresearch:eval:circular`, and live madge zero-match
   evidence for `utils/safeJsonStringify.ts + config/config.ts`.

## What Changed

- Committed the telemetry types config contract slice as `bbca460c6`.
- Reranked from a clean tree and selected this small stale-type edge because it
  is much safer than the remaining high-count GeneralistAgent, subagent-tool,
  and MessageBus clusters.

## Validation

- validated for current safeJsonStringify config slice:
  - focused test command/result: skipped for preparation only; run
    `npm --workspace @google/gemini-cli-core exec -- vitest run src/utils/safeJsonStringify.test.ts --coverage.enabled=false`
    after the product edit.
  - touched package build command/result: skipped for preparation only; run
    `npm --workspace @google/gemini-cli-core run build` after the product edit.
  - targeted eslint command/result: skipped for preparation only; run
    `npm --workspace @google/gemini-cli-core exec -- eslint src/utils/safeJsonStringify.ts src/utils/safeJsonStringify.test.ts --max-warnings 0`
    after the product edit.
  - circular advisory command/result: `npm run autoresearch:eval:circular`
    exited 1 with `61 new circular import cycle(s) detected beyond baseline`.
  - helper-name circular evidence: skipped for preparation only; record a live
    madge helper check for `utils/safeJsonStringify.ts` with
    `matchingCycles: []` after the product edit.
  - target-cycle circular evidence: live madge target check returned
    `{"target":"config/config.ts + utils/safeJsonStringify.ts","matchingCount":1,"sample":[["config/config.ts","agents/registry.ts","agents/generalist-agent.ts","config/agent-loop-context.ts","confirmation-bus/message-bus.ts","policy/policy-engine.ts","safety/checker-runner.ts","safety/registry.ts","safety/conseca/conseca.ts","telemetry/conseca-logger.ts","telemetry/clearcut-logger/clearcut-logger.ts","utils/safeJsonStringify.ts"]]}`.

## Outcome

- decision: prepared for implementation.
- rationale: this is a bounded cleanup with one direct stale type edge and a
  direct focused test.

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
- Keep `EditTool`, `WriteFileTool`, and MCP manager seams as later candidates;
  they have more runtime surface than this safeJsonStringify stale-type slice.

## Next Step

- Start this slice with
  `npm run docs:start-slice -- --handoff docs/process/SESSION_HANDOFF_2026-05-07_SAFE_JSON_STRINGIFY_CONFIG.md --scope docs/process/SESSION_HANDOFF_2026-05-07_SAFE_JSON_STRINGIFY_CONFIG.md --scope packages/core/src/utils/safeJsonStringify.ts --scope packages/core/src/utils/safeJsonStringify.test.ts`,
  then remove the stale `Config` type import and validate it.
