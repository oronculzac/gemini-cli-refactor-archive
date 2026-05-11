# Session Handoff

Preferred compact entrypoint for the next session:

- [CURRENT_SLICE.md](/home/tehbobas/Documents/dev/Codex/gem-cli/docs/process/CURRENT_SLICE.md)

Previous handoff:

- [SESSION_HANDOFF_2026-05-11_SUBAGENT_RUNTIME_CHAIN_DESIGN.md](/home/tehbobas/Documents/dev/Codex/gem-cli/docs/process/SESSION_HANDOFF_2026-05-11_SUBAGENT_RUNTIME_CHAIN_DESIGN.md)

## Current Slice

- branch: `codex/refactor/main`
- active product repair slice: remove static subagent-tool-wrapper -> browser
  invocation coupling by moving browser subagent invocation creation behind a
  runtime-owned lazy wrapper seam in `SubagentToolWrapper`
- writable scope:
  - `packages/core/src/agents/subagent-tool-wrapper.ts`
  - `packages/core/src/agents/subagent-tool-wrapper.test.ts`
  - `packages/core/src/agents/browser/browserAgentInvocation.ts`
  - `docs/process/SESSION_HANDOFF_2026-05-11_SUBAGENT_TOOL_WRAPPER_RUNTIME.md`
  - `docs/process/ACTIVE_SLICE_SCOPE.json`
  - `docs/process/CURRENT_SLICE.md`
  - `docs/process/GIT_PREFLIGHT.md`
  - `docs/process/NEXT_SESSION_PROMPT.md`
- discard criteria:
  - live cycles do not decrease for the dominant
    `config/config.ts + agents/subagent-tool.ts` or
    `agents/subagent-tool-wrapper.ts + agents/browser/browserAgentInvocation.ts`
    targets
  - `npm run build --workspace @google/gemini-cli-core` or lint fails for
    reasons introduced by this slice
  - browser-local execution semantics change (including tool wiring, activity
    telemetry, or MCP setup behavior)
  - new dependencies are pulled through `config/config.ts`, `index.ts`, or
    `agent-loop-context`
  - the slice adds behavior changes to sandbox, trust, policy, MCP, or scheduler
    internals

## Candidate Analysis

Fresh probes from `docs:rerank-circular` confirm the chain still has `16`
cycles:

- `config/config.ts -> agents/subagent-tool.ts`: `matchingCount: 12`
- `agents/subagent-tool.ts -> agents/subagent-tool-wrapper.ts`:
  `matchingCount: 11`
- `agents/subagent-tool-wrapper.ts -> agents/browser/browserAgentInvocation.ts`:
  `matchingCount: 11`
- `agents/browser/browserAgentInvocation.ts -> agents/local-executor.ts`:
  `matchingCount: 10`
- `agents/local-executor.ts -> agents/agent-scheduler.ts`: `matchingCount: 8`
- `agents/agent-scheduler.ts -> scheduler/scheduler.ts`: `matchingCount: 7`

From the inspected dominant chain files, this seam is the only one that:

- is single-target (wrapper -> browser invocation)
- avoids touching scheduler, policy, trust, sandbox, MCP, or browser-setup
  behavior immediately
- has a clear static import to remove without broad rewiring

## Fix Plan

1. In `SubagentToolWrapper`, move browser agent branch from static class-level
   dependency to runtime-lazy path:
   - replace direct `BrowserAgentInvocation` import and constructor call with a
     `create` helper that loads the browser invocation class on demand
   - keep the `BROWSER_AGENT_NAME` branch behavior and output contract unchanged
2. Keep `BrowserAgentInvocation` behavior and interfaces unchanged unless
   required by typing for the new seam.
3. Validate exact cycle reduction against:
   - `agents/subagent-tool-wrapper.ts + agents/browser/browserAgentInvocation.ts`
   - `agents/browser/browserAgentInvocation.ts + agents/local-executor.ts`
   - `config/config.ts + agents/subagent-tool.ts`
4. Keep all existing execution, confirmation, and cleanup behavior unchanged.

## Validation

- validated for current subagent tool wrapper runtime handoff:
  - focused test command/result:
    `npm --workspace @google/gemini-cli-core exec -- vitest run src/agents/subagent-tool-wrapper.test.ts src/agents/browser/browserAgentInvocation.test.ts --coverage.enabled=false`
    exited 0 and passed `26` tests.
  - touched package build command/result:
    `npm run build --workspace @google/gemini-cli-core` exited 0.
  - targeted eslint command/result:
    `npm --workspace @google/gemini-cli-core exec -- eslint src/agents/subagent-tool-wrapper.ts src/agents/subagent-tool-wrapper.test.ts src/agents/browser/browserAgentInvocation.ts --max-warnings 0`
    exited 0.
  - circular advisory command/result: `npm run autoresearch:eval:circular`
    exited 1 and reported
    `31 new circular import cycle(s) detected beyond baseline`.
  - rerank command/result:
    `npm run docs:rerank-circular -- --target agents/subagent-tool-wrapper.ts+agents/browser/browserAgentInvocation.ts --target agents/browser/browserAgentInvocation.ts+agents/local-executor.ts --target config/config.ts+agents/subagent-tool.ts --target agents/subagent-tool-wrapper.ts --top 25`
    exited 0 and reported `15` live madge cycles.
  - target-cycle circular zero-match evidence for
    `agents/subagent-tool-wrapper.ts + agents/browser/browserAgentInvocation.ts`:
    live madge target check returned
    `{"target":"agents/subagent-tool-wrapper.ts + agents/browser/browserAgentInvocation.ts","cycleCount":15,"matchingCycles":[]}`.
  - target-cycle circular zero-match evidence for
    `agents/browser/browserAgentInvocation.ts + agents/local-executor.ts`: live
    madge target check returned
    `{"target":"agents/browser/browserAgentInvocation.ts + agents/local-executor.ts","cycleCount":15,"matchingCycles":[]}`.
  - helper-name circular evidence skipped for new helper files: this slice added
    no new helper file; `subagent-tool-wrapper.ts` remains in the broader
    local-invocation chain by design while the selected browser-invocation
    target has `matchingCycles: []`.

## What Changed

- Removed the static `BrowserAgentInvocation` import from
  `packages/core/src/agents/subagent-tool-wrapper.ts`.
- Added a synchronous `LazyBrowserAgentInvocation` proxy in
  `SubagentToolWrapper`; the real browser invocation is loaded only when the
  browser agent executes.
- Kept browser invocation behavior in
  `packages/core/src/agents/browser/browserAgentInvocation.ts` unchanged.
- Added focused test coverage proving the browser invocation is not constructed
  during `build()` and is constructed when the lazy invocation executes.

## Outcome

- decision: implemented and committed in `5eec0d30a`.
- rationale: live madge cycles dropped from `16` to `15`; the selected
  `subagent-tool-wrapper.ts + browserAgentInvocation.ts` target is now
  zero-match, and focused tests/build/eslint passed.

## Open Issues

- The dominant remaining circular chain is still at `15` cycles after this
  slice.
- Previous config-side lazy-import attempt on `SubagentTool` is still unresolved
  and must not be retried without fresh evidence.

## Next Step

- This product slice is already committed in `5eec0d30a`.
- If `git status --short --branch` is clean, do not rerun this slice; rerank the
  next candidate from the clean tree with
  `npm run docs:rerank-circular -- --top 25`.
- Choose a new single-seam product handoff before editing follow-up runtime
  chain files.
