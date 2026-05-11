# Session Handoff

Preferred compact entrypoint for the next session:

- [CURRENT_SLICE.md](/home/tehbobas/Documents/dev/Codex/gem-cli/docs/process/CURRENT_SLICE.md)

Previous handoff:

- [SESSION_HANDOFF_2026-05-11_BROWSER_AGENT_FACTORY_CONFIG.md](/home/tehbobas/Documents/dev/Codex/gem-cli/docs/process/SESSION_HANDOFF_2026-05-11_BROWSER_AGENT_FACTORY_CONFIG.md)

## Current Slice

- branch: `codex/refactor/main`
- active process slice: design the next safe product seam for the remaining
  subagent/browser/scheduler circular chain
- writable scope:
  - `docs/process/SESSION_HANDOFF_2026-05-11_SUBAGENT_RUNTIME_CHAIN_DESIGN.md`
  - `docs/process/ACTIVE_SLICE_SCOPE.json`
  - `docs/process/CURRENT_SLICE.md`
  - `docs/process/GIT_PREFLIGHT.md`
  - `docs/process/NEXT_SESSION_PROMPT.md`
- discard criteria:
  - do not edit product files in this design slice
  - do not retry the already-discarded narrow `generalist-agent.ts` context
    tweak
  - do not retry the config-side lazy import for subagent registration unless a
    fresh design explains why it will reduce the current target matches
  - do not change browser MCP setup, sandbox, policy, trust, auth, or scheduler
    execution behavior while still in design mode
  - do not start a broad product slice without an explicit new handoff and
    declared product writable scope

## Candidate Analysis

Fresh clean-tree rerank reports `16` live madge cycles.

Dominant chain:

- `config/config.ts -> agents/subagent-tool.ts`: `matchingCount: 12`
- `agents/subagent-tool.ts -> agents/subagent-tool-wrapper.ts`:
  `matchingCount: 11`
- `agents/subagent-tool-wrapper.ts -> agents/browser/browserAgentInvocation.ts`:
  `matchingCount: 11`
- `agents/browser/browserAgentInvocation.ts -> agents/local-executor.ts`:
  `matchingCount: 10`
- `agents/local-executor.ts -> agents/agent-scheduler.ts`: `matchingCount: 8`
- `agents/agent-scheduler.ts -> scheduler/scheduler.ts`: `matchingCount: 7`
- `config/config.ts -> agents/registry.ts`: `matchingCount: 3`

This is now a runtime-boundary problem, not another isolated type-import
cleanup. The top chain crosses config, subagent tool registration, browser
invocation, local execution, agent scheduler, and scheduler internals.

## Fix Plan

1. Inspect the runtime ownership of these files before editing:
   - `packages/core/src/config/config.ts`
   - `packages/core/src/agents/subagent-tool.ts`
   - `packages/core/src/agents/subagent-tool-wrapper.ts`
   - `packages/core/src/agents/browser/browserAgentInvocation.ts`
   - `packages/core/src/agents/local-executor.ts`
   - `packages/core/src/agents/agent-scheduler.ts`
   - `packages/core/src/scheduler/scheduler.ts`
2. Generate or record the current import map for the dominant chain with
   `npm run docs:rerank-circular -- --target ...`.
3. Choose exactly one product seam and create a new product handoff before
   editing product code. Candidate directions to compare:
   - move subagent tool construction behind a runtime-owned factory/contract
     outside `config/config.ts`
   - invert wrapper/invocation dependency so browser invocation does not pull
     local executor/runtime scheduler paths into the subagent registration path
   - introduce a scheduler-facing execution contract only if it reduces target
     matches without expanding scheduler behavior
4. Define product-slice discard criteria up front:
   - no behavior changes to subagent execution, browser invocation, policy,
     sandbox, confirmation, or scheduler ordering
   - no new imports through `config/config.ts`, `index.ts`, or
     `config/agent-loop-context.ts`
   - discard if live target matches do not decrease after the first small edit
5. Activate the selected product handoff with exact product scopes, then
   validate with focused tests, build, eslint, circular advisory, and
   target-cycle zero-match evidence.

## Next Step

- From a clean tree, run the probes in `## Validation`, inspect the dominant
  chain files, and create the next product handoff for exactly one chosen seam.
- Do not edit product code under this process/design handoff.
- Do not touch `packages/core/src/agents/generalist-agent.ts`.

## Validation

- validated for current subagent runtime chain design handoff:
  - clean-tree status command/result: `git status --short --branch` exited 0 and
    returned only `## codex/refactor/main`.
  - rerank command/result:
    `npm run docs:rerank-circular -- --target config/config.ts+agents/subagent-tool.ts --target agents/subagent-tool.ts+agents/subagent-tool-wrapper.ts --target agents/subagent-tool-wrapper.ts+agents/browser/browserAgentInvocation.ts --target agents/browser/browserAgentInvocation.ts+agents/local-executor.ts --target agents/local-executor.ts+agents/agent-scheduler.ts --target agents/agent-scheduler.ts+scheduler/scheduler.ts --target config/config.ts+agents/registry.ts --top 25`
    exited 0 and reported `16` live madge cycles.
  - target evidence for `config/config.ts + agents/subagent-tool.ts`: live madge
    target check returned `matchingCount: 12`.
  - target evidence for
    `agents/subagent-tool.ts + agents/subagent-tool-wrapper.ts`: live madge
    target check returned `matchingCount: 11`.
  - target evidence for
    `agents/subagent-tool-wrapper.ts + agents/browser/browserAgentInvocation.ts`:
    live madge target check returned `matchingCount: 11`.
  - target evidence for
    `agents/browser/browserAgentInvocation.ts + agents/local-executor.ts`: live
    madge target check returned `matchingCount: 10`.
  - target evidence for `agents/local-executor.ts + agents/agent-scheduler.ts`:
    live madge target check returned `matchingCount: 8`.
  - target evidence for `agents/agent-scheduler.ts + scheduler/scheduler.ts`:
    live madge target check returned `matchingCount: 7`.
  - target evidence for `config/config.ts + agents/registry.ts`: live madge
    target check returned `matchingCount: 3`.

## What Changed

- Created a process-only design handoff for the remaining subagent/browser/
  scheduler circular chain.
- Recorded current target-match evidence and explicit guardrails for the next
  product slice.

## Outcome

- decision: prepare design-first continuation before product edits.
- rationale: remaining cycle pressure spans multiple runtime ownership areas, so
  narrow opportunistic edits are likely to drift or fail target zero-match
  validation without a predeclared product seam.

## Open Issues

- The dominant remaining circular chain is still live at `16` cycles.
- The highest edge is still `config/config.ts -> agents/subagent-tool.ts`, but a
  prior config-side lazy import attempt did not reduce the full chain enough; do
  not repeat it blindly.
- `packages/core/src/agents/generalist-agent.ts` remains blocked for narrow
  context-only retries.
