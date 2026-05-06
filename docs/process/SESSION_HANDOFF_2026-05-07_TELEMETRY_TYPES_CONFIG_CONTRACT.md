# Session Handoff

Preferred compact entrypoint for the next session:

- [CURRENT_SLICE.md](/home/tehbobas/Documents/dev/Codex/gem-cli/docs/process/CURRENT_SLICE.md)

Previous handoff:

- [SESSION_HANDOFF_2026-05-06_SHELL_UTILS_SANDBOX_CONTRACT.md](/home/tehbobas/Documents/dev/Codex/gem-cli/docs/process/SESSION_HANDOFF_2026-05-06_SHELL_UTILS_SANDBOX_CONTRACT.md)

## Current Slice

- branch: `codex/refactor/main`
- active product repair slice: break the high-count
  `telemetry/types.ts -> config/config.ts` type edge by replacing
  `telemetry/types.ts`'s concrete `Config` import with a local telemetry config
  contract
- writable scope:
  - `packages/core/src/telemetry/types.ts`
  - `docs/process/SESSION_HANDOFF_2026-05-07_TELEMETRY_TYPES_CONFIG_CONTRACT.md`
  - `docs/process/ACTIVE_SLICE_SCOPE.json`
  - `docs/process/CURRENT_SLICE.md`
  - `docs/process/GIT_PREFLIGHT.md`
  - `docs/process/NEXT_SESSION_PROMPT.md`
- discard criteria:
  - focused telemetry tests fail
  - touched package build fails
  - targeted eslint fails
  - live madge still shows `telemetry/types.ts + config/config.ts` in any cycle
  - the slice changes telemetry event names, payload keys, OpenTelemetry
    attributes, safe JSON behavior, auth/provider mapping, MCP tool counting,
    runtime-hub exports, auth, policy, trust, sandbox, or MCP behavior
  - the fix requires editing `telemetry/telemetryAttributes.ts`,
    `utils/safeJsonStringify.ts`, or `config/config.ts`; stop and report so the
    scope can be expanded deliberately

## Candidate Analysis

Clean tree after `42599a29e` reports
`62 new circular import cycle(s) detected beyond baseline` from
`npm run autoresearch:eval:circular`.

Candidate:

- `telemetry/types.ts + config/config.ts`: live madge target check returned
  `{"target":"telemetry/types.ts + config/config.ts","matchingCount":42,"sample":[["mcp/token-storage/hybrid-token-storage.ts","mcp/token-storage/keychain-token-storage.ts","services/keychainService.ts","telemetry/types.ts","config/config.ts","agents/registry.ts","agents/auth-provider/factory.ts","agents/auth-provider/oauth2-provider.ts","mcp/oauth-token-storage.ts"],["telemetry/types.ts","config/config.ts","agents/registry.ts","agents/auth-provider/factory.ts","agents/auth-provider/oauth2-provider.ts","mcp/oauth-token-storage.ts","utils/events.ts"]]}`

Cause:

- `telemetry/types.ts` imports concrete `Config` only as a type, but the
  circular tooling counts that edge and it appears in 42 current cycles.
- Most methods only pass the config through to `getCommonAttributes(config)`; a
  small number read config methods directly, such as content-generator auth type
  and session/config fields.
- Replacing the concrete import with a local structural `TelemetryConfig`
  contract should remove the direct high-count edge without changing telemetry
  runtime behavior.

## Fix Plan

1. In `packages/core/src/telemetry/types.ts`, remove
   `import type { Config } from '../config/config.js';`.
2. Add a file-local structural contract such as `TelemetryConfig`. Keep it
   narrow: include only the methods this file directly invokes and the common
   attributes surface required by `getCommonAttributes`.
3. Replace `Config` annotations in constructors and
   `toOpenTelemetryAttributes`/`toLogRecord`/`toSemanticLogRecord` signatures
   with `TelemetryConfig`.
4. Do not move event classes, rename event fields, or change payload assembly.
5. Do not edit `telemetryAttributes.ts`, `safeJsonStringify.ts`, or
   `config/config.ts` in this slice. If direct removal does not produce
   `matchingCycles: []` for `telemetry/types.ts + config/config.ts`, stop and
   report the remaining path instead of widening silently.
6. Validate with focused telemetry tests, package build, targeted eslint,
   `npm run autoresearch:eval:circular`, and live madge zero-match evidence for
   `telemetry/types.ts + config/config.ts`.

## What Changed

- Committed the shell-utils sandbox fallback slice as `42599a29e`.
- Reranked from a clean tree and selected the telemetry types config seam
  because it is a high-count direct type edge with no intended runtime behavior
  change.
- Deliberately did not select the GeneralistAgent or subagent-tool clusters:
  both require wider design work and have failed or likely-failed narrow
  type-only payoffs.

## Validation

- validated for current telemetry types config contract slice:
  - focused test command/result: skipped for preparation only; run
    `npm --workspace @google/gemini-cli-core exec -- vitest run src/telemetry/telemetry.test.ts src/telemetry/loggers.test.ts src/telemetry/metrics.test.ts --coverage.enabled=false`
    after the product edit.
  - touched package build command/result: skipped for preparation only; run
    `npm --workspace @google/gemini-cli-core run build` after the product edit.
  - targeted eslint command/result: skipped for preparation only; run
    `npm --workspace @google/gemini-cli-core exec -- eslint src/telemetry/types.ts --max-warnings 0`
    after the product edit.
  - circular advisory command/result: `npm run autoresearch:eval:circular`
    exited 1 with `62 new circular import cycle(s) detected beyond baseline`.
  - helper-name circular evidence: skipped for preparation only; record a live
    madge helper check for `telemetry/types.ts` with `matchingCycles: []` after
    the product edit.
  - target-cycle circular evidence: live madge target check returned
    `{"target":"telemetry/types.ts + config/config.ts","matchingCount":42,"sample":[["mcp/token-storage/hybrid-token-storage.ts","mcp/token-storage/keychain-token-storage.ts","services/keychainService.ts","telemetry/types.ts","config/config.ts","agents/registry.ts","agents/auth-provider/factory.ts","agents/auth-provider/oauth2-provider.ts","mcp/oauth-token-storage.ts"],["telemetry/types.ts","config/config.ts","agents/registry.ts","agents/auth-provider/factory.ts","agents/auth-provider/oauth2-provider.ts","mcp/oauth-token-storage.ts","utils/events.ts"]]}`.

## Outcome

- decision: prepared for implementation.
- rationale: this is a bounded non-GeneralistAgent, non-subagent seam with the
  highest observed direct-cycle payoff that can plausibly remain type-only.

## Open Issues

- Do not retry the narrow GeneralistAgent type-only slice. A real fix there
  needs a wider prompt ownership plan around `core/prompts.ts`,
  `prompts/promptProvider.ts`, and `config/agent-loop-context.ts`.
- Do not start a narrow `agents/subagent-tool.ts` type-only slice. The current
  cycle evidence shows broad paths through wrapper/browser/scheduler code, so
  that seam needs its own design before implementation.
- Keep `EditTool`, `WriteFileTool`, and MCP manager seams as later candidates;
  they have more runtime surface than this telemetry type-contract slice.
- If removing the direct `Config` import exposes a remaining
  `telemetry/types.ts -> telemetryAttributes.ts -> config/config.ts` or
  `telemetry/types.ts -> safeJsonStringify.ts -> config/config.ts` path, stop
  and report it instead of expanding the slice silently.

## Next Step

- Start this slice with
  `npm run docs:start-slice -- --handoff docs/process/SESSION_HANDOFF_2026-05-07_TELEMETRY_TYPES_CONFIG_CONTRACT.md --scope docs/process/SESSION_HANDOFF_2026-05-07_TELEMETRY_TYPES_CONFIG_CONTRACT.md --scope packages/core/src/telemetry/types.ts`,
  then implement the local `TelemetryConfig` contract and validate it.
