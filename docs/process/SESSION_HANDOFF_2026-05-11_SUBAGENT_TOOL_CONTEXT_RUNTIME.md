# Session Handoff

Preferred compact entrypoint for the next session:

- [CURRENT_SLICE.md](/home/tehbobas/Documents/dev/Codex/gem-cli/docs/process/CURRENT_SLICE.md)

Previous handoff:

- [SESSION_HANDOFF_2026-05-11_AGENT_REGISTRY_CONTEXT.md](/home/tehbobas/Documents/dev/Codex/gem-cli/docs/process/SESSION_HANDOFF_2026-05-11_AGENT_REGISTRY_CONTEXT.md)

## Current Slice

- branch: `codex/refactor/main`
- active product repair slice: remove `subagent-tool.ts` static cycle edges
  while preserving subagent tool runtime behavior
- writable scope:
  - `packages/core/src/agents/subagent-tool.ts`
  - `packages/core/src/agents/subagent-tool.test.ts`
  - `packages/core/src/utils/fastAckText.ts`
  - `packages/core/src/utils/fastAckHelper.ts`
  - `packages/core/src/utils/fastAckHelper.test.ts`
  - `docs/process/SESSION_HANDOFF_2026-05-11_SUBAGENT_TOOL_CONTEXT_RUNTIME.md`
  - `docs/process/ACTIVE_SLICE_SCOPE.json`
  - `docs/process/CURRENT_SLICE.md`
  - `docs/process/GIT_PREFLIGHT.md`
  - `docs/process/NEXT_SESSION_PROMPT.md`
- discard criteria:
  - focused subagent tool or fast-ack tests fail for slice-introduced reasons
  - touched package build or targeted eslint fails for slice-introduced reasons
  - live target matches do not decrease for
    `config/config.ts + agents/subagent-tool.ts`
  - the slice edits `packages/core/src/agents/generalist-agent.ts`
  - the slice changes local, remote, or browser subagent invocation behavior
  - the slice changes fast-ack generation behavior beyond moving pure formatting
    helpers to a leaf module

## Candidate Analysis

Fresh clean-tree rerank reports `6` live madge cycles.

Subagent-tool-related matches:

- `config/config.ts + agents/subagent-tool.ts`: `matchingCount: 4`
- `agents/subagent-tool.ts + agents/subagent-tool-wrapper.ts`:
  `matchingCount: 2`
- `agents/subagent-tool.ts + utils/fastAckHelper.ts`: `matchingCount: 1`
- `agents/subagent-tool.ts`: `matchingCount: 4`

Rationale:

- `subagent-tool.ts` imports concrete config/context types and is constructed by
  `config/config.ts`, creating a direct cycle path.
- `subagent-tool.ts` statically imports `subagent-tool-wrapper.ts`; the wrapper
  owns remote/browser/local runtime loading and currently pulls the static graph
  toward `config/agent-loop-context.ts`.
- `subagent-tool.ts` imports `formatUserHintsForModel` from `fastAckHelper.ts`,
  but that helper module also owns LLM-backed generation and imports
  `core/baseLlmClient.ts`. The formatter is pure and can live in the existing
  leaf `fastAckText.ts`.

## Fix Plan

1. Replace `subagent-tool.ts` concrete `Config`/`AgentLoopContext` imports with
   local structural contracts for the exact context surface it uses.
2. Replace the static `SubagentToolWrapper` import with a guarded lazy runtime
   import inside `SubAgentInvocation`.
3. Move pure user-hint formatting exports to `fastAckText.ts`; re-export/import
   them from `fastAckHelper.ts` for compatibility, then point `subagent-tool.ts`
   at the leaf.
4. Keep `shouldConfirmExecute`, `execute`, trace metadata, user-hint injection,
   read-only logic, and invocation construction behavior unchanged.
5. Validate target reduction against:
   - `config/config.ts + agents/subagent-tool.ts`
   - `agents/subagent-tool.ts + agents/subagent-tool-wrapper.ts`
   - `agents/subagent-tool.ts + utils/fastAckHelper.ts`
   - `agents/subagent-tool.ts`

## Next Step

- Commit this completed subagent-tool runtime-boundary slice, then rerank the
  next candidate from a clean tree.
- Do not touch `packages/core/src/agents/generalist-agent.ts`.

## Validation

- validated for current subagent tool context runtime handoff:
  - clean-tree command/result: `git status --short --branch` exited 0 and
    returned `## codex/refactor/main`.
  - focused test command/result:
    `npm --workspace @google/gemini-cli-core exec -- vitest run src/agents/subagent-tool.test.ts src/agents/subagent-tool-wrapper.test.ts src/utils/fastAckHelper.test.ts --coverage.enabled=false`
    exited 0 and passed `34` tests.
  - touched package build command/result:
    `npm run build --workspace @google/gemini-cli-core` exited 0.
  - targeted eslint command/result:
    `npm --workspace @google/gemini-cli-core exec -- eslint src/agents/subagent-tool.ts src/agents/subagent-tool.test.ts src/agents/subagent-tool-wrapper.test.ts src/utils/fastAckText.ts src/utils/fastAckHelper.ts src/utils/fastAckHelper.test.ts --max-warnings 0`
    exited 0.
  - rerank command/result:
    `npm run docs:rerank-circular -- --target config/config.ts+agents/subagent-tool.ts --target agents/subagent-tool.ts+agents/subagent-tool-wrapper.ts --target agents/subagent-tool.ts+utils/fastAckHelper.ts --target agents/subagent-tool.ts --target utils/fastAckText.ts --target agents/subagent-tool-wrapper.ts+agents/remote-invocation.ts --top 25`
    exited 0 and reported `5` live madge cycles.
  - circular advisory command/result: `npm run autoresearch:eval:circular`
    exited 1 and reported
    `12 new circular import cycle(s) detected beyond baseline`.
  - target-cycle circular zero-match evidence for
    `config/config.ts + agents/subagent-tool.ts`: live madge target check
    returned
    `{"target":"config/config.ts + agents/subagent-tool.ts","cycleCount":5,"matchingCycles":[]}`.
  - target-cycle circular zero-match evidence for
    `agents/subagent-tool.ts + agents/subagent-tool-wrapper.ts`: live madge
    target check returned
    `{"target":"agents/subagent-tool.ts + agents/subagent-tool-wrapper.ts","cycleCount":5,"matchingCycles":[]}`.
  - target-cycle circular zero-match evidence for
    `agents/subagent-tool.ts + utils/fastAckHelper.ts`: live madge target check
    returned
    `{"target":"agents/subagent-tool.ts + utils/fastAckHelper.ts","cycleCount":5,"matchingCycles":[]}`.
  - helper-name circular evidence for `agents/subagent-tool.ts`: live madge
    helper check returned
    `{"target":"agents/subagent-tool.ts","cycleCount":5,"matchingCycles":[]}`.
  - helper-name circular evidence for `utils/fastAckText.ts`: live madge helper
    check returned
    `{"target":"utils/fastAckText.ts","cycleCount":5,"matchingCycles":[]}`.

## What Changed

- Replaced `subagent-tool.ts` concrete `Config` and `AgentLoopContext` type
  usage with a local `SubagentToolContext` contract.
- Replaced the static `SubagentToolWrapper` import in `subagent-tool.ts` with a
  guarded lazy runtime import used by `SubAgentInvocation`.
- Moved pure user-steering/background-formatting helpers into the existing leaf
  `utils/fastAckText.ts`, with `fastAckHelper.ts` re-exporting them for
  compatibility.
- Retargeted `subagent-tool.ts` to import `formatUserHintsForModel` from
  `fastAckText.ts`.
- Did not edit `packages/core/src/agents/generalist-agent.ts`.

## Outcome

- decision: keep and commit the subagent-tool-side decoupling.
- result: all `subagent-tool.ts` target matches dropped to zero and live madge
  cycles dropped from `6` to `5`.
- rationale: the slice removed subagent-tool-owned static edges without changing
  local, remote, or browser subagent invocation behavior and without touching
  `config/config.ts`, `generalist-agent.ts`, scheduler, policy, sandbox, trust,
  or MCP behavior.

## Open Issues

- `config/config.ts` remains the dominant hub with `5` live matches.
- `config/agent-loop-context.ts` still has two matches.
- Direct config/core-client and config/local-LiteRT cycles remain outside this
  slice.
