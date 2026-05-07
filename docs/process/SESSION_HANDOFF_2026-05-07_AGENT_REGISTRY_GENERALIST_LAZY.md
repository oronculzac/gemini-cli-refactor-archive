# Session Handoff

Preferred compact entrypoint for the next session:

- [CURRENT_SLICE.md](/home/tehbobas/Documents/dev/Codex/gem-cli/docs/process/CURRENT_SLICE.md)

Previous handoff:

- [SESSION_HANDOFF_2026-05-07_TELEMETRY_SDK_BUFFER_STATE.md](/home/tehbobas/Documents/dev/Codex/gem-cli/docs/process/SESSION_HANDOFF_2026-05-07_TELEMETRY_SDK_BUFFER_STATE.md)

## Current Slice

- branch: `codex/refactor/main`
- active product slice: break the static built-in-agent edge
  `agents/registry.ts -> agents/generalist-agent.ts` without retrying the failed
  narrow GeneralistAgent type-only edit
- writable scope:
  - `packages/core/src/agents/registry.ts`
  - `packages/core/src/agents/registry.test.ts`
  - `packages/core/src/agents/generalist-agent.ts`
  - `packages/core/src/agents/generalist-agent.test.ts`
  - `docs/process/SESSION_HANDOFF_2026-05-07_AGENT_REGISTRY_GENERALIST_LAZY.md`
  - `docs/process/ACTIVE_SLICE_SCOPE.json`
  - `docs/process/CURRENT_SLICE.md`
  - `docs/process/GIT_PREFLIGHT.md`
  - `docs/process/NEXT_SESSION_PROMPT.md`
- discard criteria:
  - `agents/registry.ts + agents/generalist-agent.ts` still has nonzero matching
    cycles after the edit
  - registry initialization order changes in a way that breaks built-in agent
    availability
  - focused agent registry or generalist tests fail
  - touched package build or targeted eslint fails
  - the edit widens into prompt-provider ownership, subagent runtime, browser
    runtime, auth, policy, sandbox, trust, or MCP behavior

## Candidate Analysis

- Clean rerank after `10fd54acf` reports 74 live source cycles.
- Top cycle pressure:
  - `config/config.ts -> agents/registry.ts`: 27 matches
  - `agents/registry.ts -> agents/generalist-agent.ts`: 25 matches
  - `agents/generalist-agent.ts -> config/agent-loop-context.ts`: 25 matches
- The previous local GeneralistAgent context/type edit was discarded because it
  did not honestly clear the broader cycle surface.
- This candidate targets the registry static import edge instead. The likely
  implementation is to remove the static `GeneralistAgent` import from
  `agents/registry.ts` and load/register it inside the already-async registry
  initialization path.

## Next Step

- Start this slice, inspect `agents/registry.ts` and its tests, then sever the
  static `agents/registry.ts -> agents/generalist-agent.ts` edge while
  preserving built-in agent behavior. Validate and commit only if the target
  edge returns `matchingCycles: []`.

## Rerank Evidence

- clean-tree rerank command/result: `npm run docs:rerank-circular -- --top 25`
  returned `cycleCount: 74`.
- target rerank command/result:
  `npm run docs:rerank-circular -- --target agents/generalist-agent.ts --target agents/registry.ts+agents/generalist-agent.ts --target core/prompts.ts+agents/generalist-agent.ts --target prompts/promptProvider.ts+agents/codebase-investigator.ts --top 5`
  returned
  `{"target":"agents/registry.ts + agents/generalist-agent.ts","matchingCount":25}`.

## Validation

- validated for current AgentRegistryGeneralistLazy handoff:
  - process check command/result:
    `npm run docs:current-slice -- --check --handoff docs/process/SESSION_HANDOFF_2026-05-07_AGENT_REGISTRY_GENERALIST_LAZY.md`
    passed.
  - clean-tree rerank command/result: `npm run docs:rerank-circular -- --top 25`
    returned `cycleCount: 74`.
  - target rerank command/result:
    `npm run docs:rerank-circular -- --target agents/generalist-agent.ts --target agents/registry.ts+agents/generalist-agent.ts --target core/prompts.ts+agents/generalist-agent.ts --target prompts/promptProvider.ts+agents/codebase-investigator.ts --top 5`
    returned
    `{"target":"agents/registry.ts + agents/generalist-agent.ts","matchingCount":25}`.

## What Changed

- Created this handoff from the clean-tree rerank after commit `10fd54acf`.
- Pointed the next session at a concrete registry/generalist static import seam
  instead of the discarded GeneralistAgent type-only edit.
- Refreshed `CURRENT_SLICE.md`, `GIT_PREFLIGHT.md`, `NEXT_SESSION_PROMPT.md`,
  and `ACTIVE_SLICE_SCOPE.json` to this handoff.

## Outcome

- decision: start this as the next product slice from a clean tree.
- rationale: the candidate has high current target pressure
  (`agents/registry.ts + agents/generalist-agent.ts` matchingCount 25) and a
  narrow discard boundary.

## Open Issues

- Do not retry the narrow GeneralistAgent type-only slice. It was discarded
  because scoped target matches remained nonzero.
- If lazy built-in registration leaves the target edge nonzero, stop and rerank;
  do not expand into prompt-provider ownership in the same slice.
- A broader prompt ownership cleanup around `core/prompts.ts`,
  `prompts/promptProvider.ts`, and `config/agent-loop-context.ts` may still be
  needed later.
