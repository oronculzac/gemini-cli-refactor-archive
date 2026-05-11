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

- Implement this registry-context slice with focused tests/build/eslint/circular
  checks before any follow-up seam work.
- Do not touch `packages/core/src/agents/generalist-agent.ts`.

## Validation

- validated for current agent registry context handoff:
  - clean-tree command/result: `git status --short --branch` exited 0 and
    returned `## codex/refactor/main`.
  - rerank command/result:
    `npm run docs:rerank-circular -- --target config/config.ts+agents/registry.ts --target agents/registry.ts+agents/generalist-agent.ts --target agents/generalist-agent.ts+config/agent-loop-context.ts --target config/config.ts+agents/subagent-tool.ts --target agents/subagent-tool.ts+config/config.ts --target agents/subagent-tool.ts+utils/fastAckHelper.ts --target config/config.ts+core/client.ts --target config/config.ts+core/localLiteRtLmClient.ts --top 25`
    exited 0 and reported `7` live madge cycles.
  - target evidence for `config/config.ts + agents/registry.ts`: live madge
    target check returned `matchingCount: 3`.
  - target evidence for `agents/registry.ts + agents/generalist-agent.ts`: live
    madge target check returned `matchingCount: 2`.
  - target evidence for
    `agents/generalist-agent.ts + config/agent-loop-context.ts`: live madge
    target check returned `matchingCount: 2`.

## What Changed

- Created this product handoff and scoped the next registry-owned seam.
- No product files have been edited yet in this handoff.

## Outcome

- decision: proceed with registry-side decoupling only.
- rationale: registry currently accounts for the highest non-config remaining
  cycle pressure and can likely reduce three matches without entering scheduler,
  policy, sandbox, trust, MCP, or `generalist-agent.ts`.

## Open Issues

- `config/config.ts` remains the dominant hub with `7` live matches.
- `agents/subagent-tool.ts` still has two matches, including a small
  `fastAckHelper` route.
- Direct config/core-client cycles remain after the registry seam and need
  separate handoffs.
