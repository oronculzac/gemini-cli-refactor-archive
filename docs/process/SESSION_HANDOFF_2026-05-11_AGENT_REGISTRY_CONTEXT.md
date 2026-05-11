# Session Handoff

Preferred compact entrypoint for the next session:

- [CURRENT_SLICE.md](/home/tehbobas/Documents/dev/Codex/gem-cli/docs/process/CURRENT_SLICE.md)

Previous handoff:

- [SESSION_HANDOFF_2026-05-11_SUBAGENT_TOOL_LOCAL_RUNTIME.md](/home/tehbobas/Documents/dev/Codex/gem-cli/docs/process/SESSION_HANDOFF_2026-05-11_SUBAGENT_TOOL_LOCAL_RUNTIME.md)

## Current Slice

- branch: `codex/refactor/main`
- active product repair slice: remove remaining registry-owned static cycle
  edges without touching `packages/core/src/agents/generalist-agent.ts`
- writable scope:
  - `packages/core/src/agents/registry.ts`
  - `packages/core/src/agents/registry.test.ts`
  - `docs/process/SESSION_HANDOFF_2026-05-11_AGENT_REGISTRY_CONTEXT.md`
  - `docs/process/ACTIVE_SLICE_SCOPE.json`
  - `docs/process/CURRENT_SLICE.md`
  - `docs/process/GIT_PREFLIGHT.md`
  - `docs/process/NEXT_SESSION_PROMPT.md`
- discard criteria:
  - focused registry tests fail for slice-introduced reasons
  - touched package build or targeted eslint fails for slice-introduced reasons
  - live target matches do not decrease for
    `config/config.ts + agents/registry.ts`
  - the slice edits `packages/core/src/agents/generalist-agent.ts`
  - the slice changes agent registration order, enabled/disabled override
    semantics, remote agent behavior, policy registration, or model override
    registration
  - a local registry config contract expands into unrelated config behavior
    beyond the methods already used by `AgentRegistry`

## Candidate Analysis

Fresh clean-tree rerank reports `7` live madge cycles.

Registry-related matches:

- `config/config.ts + agents/registry.ts`: `matchingCount: 3`
- `agents/registry.ts + agents/generalist-agent.ts`: `matchingCount: 2`
- `agents/generalist-agent.ts + config/agent-loop-context.ts`:
  `matchingCount: 2`

Other remaining matches:

- `config/config.ts + agents/subagent-tool.ts`: `matchingCount: 2`
- `agents/subagent-tool.ts + utils/fastAckHelper.ts`: `matchingCount: 1`
- `config/config.ts + core/client.ts`: `matchingCount: 1`
- `config/config.ts + core/localLiteRtLmClient.ts`: `matchingCount: 1`

Rationale:

- `registry.ts` still imports concrete `Config` as a type and statically imports
  `GeneralistAgent`.
- `config/config.ts` imports/constructs `AgentRegistry`, so registry-to-config
  type coupling can still be part of direct registry cycles.
- The generalist edge should be cut from the registry side if possible. Do not
  retry the previous narrow `generalist-agent.ts` context-only edit; it did not
  clear target matches when attempted earlier.

## Fix Plan

1. Replace the `Config`/`AgentOverride` import from `../config/config.js` in
   `registry.ts`:
   - import `AgentOverride` from the leaf `../config/types.js`
   - introduce a local `AgentRegistryConfig` contract for the exact config
     surface used by `AgentRegistry`
2. Lazy-load `GeneralistAgent` from `registry.ts` without editing
   `generalist-agent.ts`.
   - If `loadBuiltInAgents()` must become async, update only the callsites in
     `registry.ts` and direct tests.
   - Preserve built-in registration order: `CodebaseInvestigatorAgent`,
     `CliHelpAgent`, `GeneralistAgent`, browser, memory manager.
3. Keep browser, memory manager, CLI help, codebase investigator, remote agent,
   policy, and model-config behavior unchanged.
4. Validate exact target reduction against:
   - `config/config.ts + agents/registry.ts`
   - `agents/registry.ts + agents/generalist-agent.ts`
   - `agents/generalist-agent.ts + config/agent-loop-context.ts`
5. If a one-file registry change cannot reduce these target matches without
   behavior drift, stop and update this handoff with the blocker rather than
   widening into `generalist-agent.ts` or `config/config.ts`.

## Next Step

- Commit this completed registry-context slice, then rerank the next candidate
  from a clean tree.
- Do not touch `packages/core/src/agents/generalist-agent.ts`.

## Validation

- validated for current agent registry context handoff:
  - clean-tree command/result: `git status --short --branch` exited 0 and
    returned `## codex/refactor/main`.
  - focused test command/result:
    `npm --workspace @google/gemini-cli-core exec -- vitest run src/agents/registry.test.ts src/agents/generalist-agent.test.ts --coverage.enabled=false`
    exited 0 and passed `59` tests. It emitted the existing non-fatal
    `MaxListenersExceededWarning` from registry test listener accumulation.
  - touched package build command/result:
    `npm run build --workspace @google/gemini-cli-core` exited 0.
  - targeted eslint command/result:
    `npm --workspace @google/gemini-cli-core exec -- eslint src/agents/registry.ts src/agents/registry.test.ts --max-warnings 0`
    exited 0.
  - rerank command/result:
    `npm run docs:rerank-circular -- --target config/config.ts+agents/registry.ts --target agents/registry.ts+agents/generalist-agent.ts --target agents/generalist-agent.ts+config/agent-loop-context.ts --target config/config.ts+agents/subagent-tool.ts --target agents/subagent-tool.ts+config/config.ts --target agents/subagent-tool.ts+utils/fastAckHelper.ts --target config/config.ts+core/client.ts --target config/config.ts+core/localLiteRtLmClient.ts --top 25`
    exited 0 and reported `6` live madge cycles.
  - circular advisory command/result: `npm run autoresearch:eval:circular`
    exited 1 and reported
    `15 new circular import cycle(s) detected beyond baseline`.
  - target-cycle circular zero-match evidence for
    `config/config.ts + agents/registry.ts`: live madge target check returned
    `{"target":"config/config.ts + agents/registry.ts","cycleCount":6,"matchingCycles":[]}`.
  - target-cycle circular zero-match evidence for
    `agents/registry.ts + agents/generalist-agent.ts`: live madge target check
    returned
    `{"target":"agents/registry.ts + agents/generalist-agent.ts","cycleCount":6,"matchingCycles":[]}`.
  - target-cycle circular zero-match evidence for
    `agents/generalist-agent.ts + config/agent-loop-context.ts`: live madge
    target check returned
    `{"target":"agents/generalist-agent.ts + config/agent-loop-context.ts","cycleCount":6,"matchingCycles":[]}`.
  - helper-name circular evidence skipped for new helper files: this slice added
    no new helper files.

## What Changed

- Replaced the `registry.ts` type import from `../config/config.js` with leaf
  imports from `../config/types.js`.
- Added a local `AgentRegistryConfig` contract for the config surface used by
  `AgentRegistry`.
- Replaced the static `GeneralistAgent` import with a guarded lazy runtime
  import from `registry.ts`.
- Made built-in agent loading async-aware while preserving built-in registration
  order: `CodebaseInvestigatorAgent`, `CliHelpAgent`, `GeneralistAgent`,
  browser, memory manager.
- Did not edit `packages/core/src/agents/generalist-agent.ts`.

## Outcome

- decision: keep and commit the registry-side decoupling.
- result: registry-related target matches dropped to zero and live madge cycles
  dropped from `7` to `6`.
- rationale: the slice removed registry-owned static edges without changing
  agent registration behavior or entering scheduler, policy, sandbox, trust,
  MCP, or `generalist-agent.ts`.

## Open Issues

- `config/config.ts` remains the dominant hub with `6` live matches.
- `agents/subagent-tool.ts` still has four matches, including a small
  `fastAckHelper` route.
- Direct config/core-client cycles remain after the registry seam and need
  separate handoffs.
