# Session Handoff

Preferred compact entrypoint for the next session:

- [CURRENT_SLICE.md](/home/tehbobas/Documents/dev/Codex/gem-cli/docs/process/CURRENT_SLICE.md)

Previous handoff:

- [SESSION_HANDOFF_2026-05-11_SUBAGENT_TOOL_WRAPPER_RUNTIME.md](/home/tehbobas/Documents/dev/Codex/gem-cli/docs/process/SESSION_HANDOFF_2026-05-11_SUBAGENT_TOOL_WRAPPER_RUNTIME.md)

## Current Slice

- branch: `codex/refactor/main`
- active product repair slice: remove static
  `SubagentToolWrapper -> LocalSubagentInvocation` coupling by moving local
  invocation creation behind a runtime-owned lazy boundary
- writable scope:
  - `packages/core/src/agents/subagent-tool-wrapper.ts`
  - `packages/core/src/agents/subagent-tool-wrapper.test.ts`
  - `docs/process/SESSION_HANDOFF_2026-05-11_SUBAGENT_TOOL_LOCAL_RUNTIME.md`
  - `docs/process/ACTIVE_SLICE_SCOPE.json`
  - `docs/process/CURRENT_SLICE.md`
  - `docs/process/GIT_PREFLIGHT.md`
  - `docs/process/NEXT_SESSION_PROMPT.md`
- discard criteria:
  - live cycles do not decrease for:
    - `agents/subagent-tool.ts + agents/subagent-tool-wrapper.ts`
    - `agents/subagent-tool-wrapper.ts + agents/local-invocation.ts`
  - cycle count increases above baseline from
    `npm run docs:rerank-circular -- --top 25`
  - touched package build or lint fail for slice-introduced reasons
  - local-subagent execution behavior changes (description, confirmation
    prompts, activity stream, or scheduling path)
  - changes required in config, policy, trust, sandbox, scheduler, or MCP
    internals

## Candidate Analysis

Current dominant chain after wrapper-browser lazy edge commit
(`npm run docs:rerank-circular -- --top 25`) remains at `15` cycles:

- `config/config.ts -> agents/subagent-tool.ts`: `11`
- `agents/subagent-tool.ts -> agents/subagent-tool-wrapper.ts`: `10`
- `agents/subagent-tool-wrapper.ts -> agents/local-invocation.ts`: `10`
- `agents/local-invocation.ts -> agents/local-executor.ts`: `10`
- `agents/local-executor.ts -> agents/agent-scheduler.ts`: `8`
- `agents/agent-scheduler.ts -> scheduler/scheduler.ts`: `7`

The dominant path now has the wrapper/browser boundary decoupled already and
shows a remaining direct wrapper-local seam.

## Fix Plan

1. Update `SubagentToolWrapper` to lazy-load `LocalSubagentInvocation` via a
   runtime import in the non-browser local branch.
2. Keep the existing wrapper-local constructor args and message bus wiring
   unchanged.
3. Preserve remote invocation static path.
4. Keep browser lazy path intact and unchanged.
5. Update `subagent-tool-wrapper.test.ts` expectations for local branch to
   assert lazy construction at execution time while preserving call parameters.
6. Re-run focused test, touched package build, targeted eslint, and circular
   advisory with helper/target zero-match evidence where applicable.

## Validation

- validated for current subagent tool local runtime handoff:
  - focused test command/result:
    `npm --workspace @google/gemini-cli-core exec -- vitest run src/agents/subagent-tool-wrapper.test.ts src/agents/local-invocation.test.ts --coverage.enabled=false`
    exited 0 and passed `25` tests.
  - touched package build command/result:
    `npm run build --workspace @google/gemini-cli-core` exited 0.
  - targeted eslint command/result:
    `npm --workspace @google/gemini-cli-core exec -- eslint src/agents/subagent-tool-wrapper.ts src/agents/subagent-tool-wrapper.test.ts --max-warnings 0`
    exited 0.
  - circular advisory command/result: `npm run autoresearch:eval:circular`
    exited 1 and reported
    `16 new circular import cycle(s) detected beyond baseline`.
  - rerank command/result:
    `npm run docs:rerank-circular -- --target agents/subagent-tool.ts+agents/subagent-tool-wrapper.ts --target agents/subagent-tool-wrapper.ts+agents/local-invocation.ts --target agents/local-invocation.ts+agents/local-executor.ts --target agents/subagent-tool-wrapper.ts --target config/config.ts+agents/subagent-tool.ts --top 25`
    exited 0 and reported `7` live madge cycles.
  - target-cycle circular zero-match evidence for
    `agents/subagent-tool.ts + agents/subagent-tool-wrapper.ts`: live madge
    target check returned
    `{"target":"agents/subagent-tool.ts + agents/subagent-tool-wrapper.ts","cycleCount":7,"matchingCycles":[]}`.
  - target-cycle circular zero-match evidence for
    `agents/subagent-tool-wrapper.ts + agents/local-invocation.ts`: live madge
    target check returned
    `{"target":"agents/subagent-tool-wrapper.ts + agents/local-invocation.ts","cycleCount":7,"matchingCycles":[]}`.
  - target-cycle circular zero-match evidence for
    `agents/local-invocation.ts + agents/local-executor.ts`: live madge target
    check returned
    `{"target":"agents/local-invocation.ts + agents/local-executor.ts","cycleCount":7,"matchingCycles":[]}`.
  - helper-name circular evidence for `agents/subagent-tool-wrapper.ts`: live
    madge helper check returned
    `{"target":"agents/subagent-tool-wrapper.ts","cycleCount":7,"matchingCycles":[]}`.

## What Changed

- Removed the static `LocalSubagentInvocation` import from
  `packages/core/src/agents/subagent-tool-wrapper.ts`.
- Added a synchronous `LazyLocalSubagentInvocation` proxy that loads the real
  local invocation only when the local subagent executes.
- Kept the remote invocation path static and left the browser lazy path intact.
- Tightened constructor typing so browser and local lazy loaders use distinct
  constructor contracts.
- Updated `subagent-tool-wrapper.test.ts` to assert local lazy construction at
  execution time while preserving constructor arguments and message-bus wiring.

## Outcome

- decision: implemented and committed in `aabacb4c6`.
- rationale: live madge cycles dropped from `15` to `7`; the selected
  wrapper-local and local-executor targets are now zero-match, and focused
  tests/build/eslint passed after tightening the dynamic import typing.

## Open Issues

- current dominant cycle count is `7` after this edit.
- the chain still routes through scheduler/runtime and cannot be fully resolved
  by wrapper-only extraction alone.

## Next Step

- This product slice is already committed in `aabacb4c6`.
- If `git status --short --branch` is clean, do not rerun this slice; rerank the
  next candidate from the clean tree with
  `npm run docs:rerank-circular -- --top 25`.
- Choose a new single-seam product handoff before editing follow-up runtime
  chain files.
