# Session Handoff

Preferred compact entrypoint for the next session:

- [CURRENT_SLICE.md](/home/tehbobas/Documents/dev/Codex/gem-cli/docs/process/CURRENT_SLICE.md)

Previous handoff:

- [SESSION_HANDOFF_2026-05-11_TOPIC_TOOL_CONFIG.md](/home/tehbobas/Documents/dev/Codex/gem-cli/docs/process/SESSION_HANDOFF_2026-05-11_TOPIC_TOOL_CONFIG.md)

## Current Slice

- branch: `codex/refactor/main`
- active product repair slice: replace the concrete `Config` type import in
  `telemetry/sdk.ts` with a local telemetry SDK config contract
- writable scope:
  - `packages/core/src/telemetry/sdk.ts`
  - `packages/core/src/telemetry/sdk.test.ts`
  - `docs/process/SESSION_HANDOFF_2026-05-11_TELEMETRY_SDK_CONFIG.md`
  - `docs/process/ACTIVE_SLICE_SCOPE.json`
  - `docs/process/CURRENT_SLICE.md`
  - `docs/process/GIT_PREFLIGHT.md`
  - `docs/process/NEXT_SESSION_PROMPT.md`
- discard criteria:
  - focused telemetry SDK tests fail
  - touched package build fails
  - targeted eslint fails
  - live madge still shows `telemetry/sdk.ts + config/config.ts` in a cycle
  - the slice changes telemetry initialization, shutdown, flushing, exporter
    selection, auth listener registration, keychain/token listener registration,
    or debug logging behavior
  - the slice edits `config/config.ts`, `telemetry/loggers.ts`,
    `telemetry/metrics.ts`, `telemetry/types.ts`, `telemetry/index.ts`,
    browser/subagent runtime, scheduler runtime, MCP runtime, or
    `packages/core/src/agents/generalist-agent.ts`

## Candidate Analysis

Clean rerank after the topic-tool config slice reports `25` live madge cycles
from `npm run docs:rerank-circular -- --top 30`.

High-count surfaces still present but not selected:

- `config/config.ts + agents/subagent-tool.ts`: `matchingCount: 16`; broad
  subagent/browser runtime chain, reserve for deliberate runtime extraction.
- `config/config.ts + agents/registry.ts` and
  `agents/generalist-agent.ts + config/agent-loop-context.ts`: known
  Generalist/registry loop; do not retry as a narrow type-only or lazy dynamic
  import seam.
- scheduler hook/tool-executor pairs: reserve for a deliberate scheduler-runtime
  slice.
- `config/config.ts + tools/mcp-client-manager.ts`: `matchingCount: 2`; MCP
  runtime surface, reserve for deliberate MCP extraction.
- `tools/tool-registry.ts + config/config.ts`: `matchingCount: 1`, but the file
  owns discovered-tool execution and registry cloning.
- browser manager/model availability/analyze screenshot targets are part of the
  broader subagent/browser runtime chain.
- `tools/shell.ts + config/config.ts`, `tools/web-fetch.ts + config/config.ts`,
  and `tools/web-search.ts + config/config.ts` already return zero matches.

Selected probe:

- `telemetry/sdk.ts + config/config.ts`: `matchingCount: 1`.

Cause:

- `telemetry/sdk.ts` imports the concrete `Config` type.
- The telemetry SDK only needs a fixed telemetry config surface:
  - telemetry enabled/use-collector/use-cli-auth settings
  - OTLP endpoint/protocol/target/outfile settings
  - session id and debug mode
  - the logger/metrics-compatible config object passed to existing telemetry
    helpers
- A local structural contract should remove the SDK-to-config type edge without
  changing telemetry runtime behavior or touching logger/metrics modules.

## Fix Plan

1. Add a local exported `TelemetrySdkConfig` contract in `telemetry/sdk.ts`.
2. Replace concrete `Config` usage in `initializeTelemetry(...)`,
   `flushTelemetry(...)`, and `shutdownTelemetry(...)` with the local contract.
3. Preserve exporter selection, auth deferral, signal handlers, listener
   cleanup, flush/shutdown behavior, and debug logging behavior.
4. If existing logger/metrics helpers still require their own config aliases,
   use a narrow local bridge at the callsite rather than editing
   `telemetry/loggers.ts`, `telemetry/metrics.ts`, or `telemetry/types.ts`.
5. Update `sdk.test.ts` mock typing to the local contract if needed.
6. Verify focused tests, build, eslint, circular advisory, and zero-match
   evidence for `telemetry/sdk.ts + config/config.ts`.

## Next Step

- Implement the scoped telemetry SDK config contract slice, then run focused
  validation and closeout.

## Validation

- validated for current telemetry sdk config handoff:
  - command: `git status --short --branch` exited 0 with clean branch
    `codex/refactor/main` before this handoff was created.
  - command: `npm run docs:rerank-circular -- --top 30` exited 0 and reported
    `25` live madge cycles.
  - command:
    `npm run docs:rerank-circular -- --target telemetry/sdk.ts+config/config.ts --target agents/browser/analyzeScreenshot.ts+config/config.ts --target agents/browser/browserAgentFactory.ts+config/config.ts --target agents/browser/browserManager.ts+config/config.ts --target agents/browser/modelAvailability.ts+config/config.ts --target tools/shell.ts+config/config.ts --target tools/web-fetch.ts+config/config.ts --target tools/web-search.ts+config/config.ts --top 20`
    exited 0 and reported `telemetry/sdk.ts + config/config.ts`
    `matchingCount: 1`.

## What Changed

- Created this scoped handoff from a clean-tree rerank.
- No product files have been edited in this handoff yet.

## Outcome

- decision: Ready to start the `telemetry/sdk.ts` local config contract
  extraction as the next deliberate telemetry-runtime slice.
- rationale: The selected target is the remaining one-match non-browser,
  non-MCP, non-scheduler runtime candidate with focused SDK tests already
  present.

## Open Issues

- Repo-wide circular evaluation remains noisy; use scoped zero-match target
  evidence for this slice.
- This is a telemetry runtime boundary. Keep the slice strictly type-contract
  focused; discard if behavior changes or the scope expands into logger/metrics
  implementation.
- Do not retry the narrow GeneralistAgent type-only slice or the lazy dynamic
  import registry slice; both left target matches nonzero.
- Keep the subagent/browser runtime chain, scheduler runtime chain, MCP manager
  seam, and tool-registry runtime surface for deliberate runtime extraction
  slices.
