# Session Handoff

Preferred compact entrypoint for the next session:

- [CURRENT_SLICE.md](/home/tehbobas/Documents/dev/Codex/gem-cli/docs/process/CURRENT_SLICE.md)

Previous handoff:

- [SESSION_HANDOFF_2026-05-11_EXIT_PLAN_MODE_CONFIG.md](/home/tehbobas/Documents/dev/Codex/gem-cli/docs/process/SESSION_HANDOFF_2026-05-11_EXIT_PLAN_MODE_CONFIG.md)

## Current Slice

- branch: `codex/refactor/main`
- active product repair slice: replace the concrete `Config` type import in
  `agents/memory-manager-agent.ts` with a local memory-manager config contract
- writable scope:
  - `packages/core/src/agents/memory-manager-agent.ts`
  - `packages/core/src/agents/memory-manager-agent.test.ts`
  - `docs/process/SESSION_HANDOFF_2026-05-11_MEMORY_MANAGER_AGENT_CONFIG.md`
  - `docs/process/ACTIVE_SLICE_SCOPE.json`
  - `docs/process/CURRENT_SLICE.md`
  - `docs/process/GIT_PREFLIGHT.md`
  - `docs/process/NEXT_SESSION_PROMPT.md`
- discard criteria:
  - focused memory-manager-agent tests fail
  - touched package build fails
  - targeted eslint fails
  - live madge still shows `agents/memory-manager-agent.ts + config/config.ts`
    in a cycle
  - the slice changes agent name, tool list, prompt text, memory flattening
    behavior, model selection, input/output schema, or routing restrictions
  - the slice edits `config/config.ts`, `agents/registry.ts`,
    `packages/core/src/agents/generalist-agent.ts`, subagent/browser runtime,
    scheduler runtime, MCP runtime, or telemetry runtime

## Candidate Analysis

Clean rerank after the exit-plan-mode config slice reports `27` live madge
cycles from `npm run docs:rerank-circular -- --top 30`.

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
- `telemetry/sdk.ts + config/config.ts`: `matchingCount: 1`, but telemetry SDK
  initialization owns listener wiring and exporter setup, so keep it for a
  deliberate telemetry-runtime slice.

Selected probe:

- `agents/memory-manager-agent.ts + config/config.ts`: `matchingCount: 1`.

Cause:

- `agents/memory-manager-agent.ts` imports the concrete `Config` type.
- The agent only needs `getUserMemory()` to build the initial context.
- A local structural contract should remove the agent-to-config type edge
  without changing the save_memory agent behavior or touching
  `agents/registry.ts`.

## Fix Plan

1. Add a local `MemoryManagerAgentConfig` contract in
   `agents/memory-manager-agent.ts` with only `getUserMemory()`.
2. Replace concrete `Config` type usage in `MemoryManagerAgent(...)` with the
   local contract.
3. Keep prompt text, memory flattening behavior, model selection, tool list,
   schemas, and restrictions unchanged.
4. Update `memory-manager-agent.test.ts` mocks only if TypeScript requires the
   new local contract shape.
5. Verify focused tests, build, eslint, circular advisory, and zero-match
   evidence for `agents/memory-manager-agent.ts + config/config.ts`.

## Next Step

- Implement the scoped memory-manager-agent config contract slice, then run
  focused validation and closeout.

## Validation

- validated for current memory manager agent config handoff:
  - command: `git status --short --branch` exited 0 with clean branch
    `codex/refactor/main` before this handoff was created.
  - command: `npm run docs:rerank-circular -- --top 30` exited 0 and reported
    `27` live madge cycles.
  - command:
    `npm run docs:rerank-circular -- --target telemetry/sdk.ts+config/config.ts --target agents/memory-manager-agent.ts+config/config.ts --target tools/tool-registry.ts+config/config.ts --target core/client.ts+core/geminiChat.ts --target core/client.ts+config/config.ts --target config/config.ts+tools/mcp-client-manager.ts --top 20`
    exited 0 and reported `agents/memory-manager-agent.ts + config/config.ts`
    `matchingCount: 1`.

## What Changed

- Created this scoped handoff from a clean-tree rerank.
- No product files have been edited in this handoff yet.

## Outcome

- decision: Ready to start the `agents/memory-manager-agent.ts` local config
  contract extraction as the next bounded product slice.
- rationale: The selected target is a one-match config edge with a single-method
  contract surface and focused tests already present.

## Open Issues

- Repo-wide circular evaluation remains noisy; use scoped zero-match target
  evidence for this slice.
- Do not retry the narrow GeneralistAgent type-only slice or the lazy dynamic
  import registry slice; both left target matches nonzero.
- Keep the subagent/browser runtime chain, scheduler runtime chain, MCP manager
  seam, tool-registry runtime surface, and telemetry SDK runtime surface for
  deliberate runtime extraction slices.
