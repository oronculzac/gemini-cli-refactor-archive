# Session Handoff

Preferred compact entrypoint for the next session:

- [CURRENT_SLICE.md](/home/tehbobas/Documents/dev/Codex/gem-cli/docs/process/CURRENT_SLICE.md)

Previous handoff:

- [SESSION_HANDOFF_2026-05-06_CLI_HELP_AGENT_CONTEXT.md](/home/tehbobas/Documents/dev/Codex/gem-cli/docs/process/SESSION_HANDOFF_2026-05-06_CLI_HELP_AGENT_CONTEXT.md)

## Current Slice

- branch: `codex/refactor/main`
- active product repair slice: break the
  `config/config.ts -> agents/registry.ts -> agents/codebase-investigator.ts`
  cycle by removing the `CodebaseInvestigatorAgent` dependency on concrete
  `Config`
- writable scope:
  - `packages/core/src/agents/codebase-investigator.ts`
  - `packages/core/src/agents/codebase-investigator.test.ts`
  - `docs/process/SESSION_HANDOFF_2026-05-06_CODEBASE_INVESTIGATOR_CONFIG.md`
  - `docs/process/ACTIVE_SLICE_SCOPE.json`
  - `docs/process/CURRENT_SLICE.md`
  - `docs/process/GIT_PREFLIGHT.md`
  - `docs/process/NEXT_SESSION_PROMPT.md`
- discard criteria:
  - focused codebase-investigator tests fail
  - touched package build fails
  - targeted eslint fails
  - live madge still shows `agents/codebase-investigator.ts + config/config.ts`
    in a cycle
  - the slice changes prompt text, model selection behavior, tool list behavior,
    `AgentRegistry`, `Config`, runtime-hub exports, auth, policy, trust,
    sandbox, MCP, or browser-agent behavior

## Candidate Analysis

Clean tree after `f6c3ba870` reports
`68 new circular import cycle(s) detected beyond baseline` from
`npm run autoresearch:eval:circular`.

The previous attempted narrow GeneralistAgent context slice should not be
repeated as-is: it removed the direct `AgentLoopContext` type import but the
runtime `core/prompts.ts` dependency kept
`agents/generalist-agent.ts + config/agent-loop-context.ts` inside live cycles.

Rerank shows a lower-payoff but cleaner direct cycle:

- `agents/codebase-investigator.ts + config/config.ts`: live madge target check
  returned
  `{"target":"agents/codebase-investigator.ts + config/config.ts","matchingCount":1,"matchingCycles":[["config/config.ts","agents/registry.ts","agents/codebase-investigator.ts"]]}`

Cause:

- `CodebaseInvestigatorAgent` imports concrete `Config` only to call
  `config.getModel()` for model selection.
- `Config` imports `AgentRegistry`, and `AgentRegistry` imports
  `CodebaseInvestigatorAgent`, forming a direct registration cycle.

## Fix Plan

1. In `packages/core/src/agents/codebase-investigator.ts`, remove the type
   import from `../config/config.js`.
2. Add a file-local structural contract such as:
   `type CodebaseInvestigatorConfig = { getModel(): string };`
3. Change `CodebaseInvestigatorAgent(config: Config)` to use the local contract.
4. Update the direct test only if TypeScript requires a narrower fake config.
5. Validate with focused codebase-investigator tests, package build, targeted
   eslint, `npm run autoresearch:eval:circular`, and live madge zero-match
   evidence for `agents/codebase-investigator.ts + config/config.ts`.

## What Changed

- Reranked after the failed narrow GeneralistAgent candidate.
- Selected the codebase-investigator config seam because it is a small,
  behavior-preserving type-boundary correction with a clear single-method
  contract.
- Implemented the seam in
  [codebase-investigator.ts](/home/tehbobas/Documents/dev/Codex/gem-cli/packages/core/src/agents/codebase-investigator.ts):
  - removed the concrete `Config` import,
  - added a local structural contract
    `type CodebaseInvestigatorConfig = { getModel(): string }`, and
  - changed `CodebaseInvestigatorAgent(config: Config)` to accept that contract.

## Validation

- validated for current CodebaseInvestigatorConfig slice:
  - focused test command result:
    `npm --workspace @google/gemini-cli-core exec -- vitest run src/agents/codebase-investigator.test.ts --coverage.enabled=false`
    passed (`4` tests).
  - touched package build command result:
    `npm run build --workspace @google/gemini-cli-core` passed.
  - targeted eslint command result:
    `npm --workspace @google/gemini-cli-core exec -- eslint src/agents/codebase-investigator.ts src/agents/codebase-investigator.test.ts --max-warnings 0`
    passed.
  - circular advisory command/result: `npm run autoresearch:eval:circular`
    exited 1 with `67 new circular import cycle(s) detected beyond baseline`.
  - helper-name circular evidence: live madge check returned
    `{"target":"agents/codebase-investigator.ts","cycleCount":113,"matchingCount":0,"matchingCycles":[]}`.
  - target-cycle circular evidence for the candidate returned
    `{"target":"agents/codebase-investigator.ts + config/config.ts","cycleCount":113,"matchingCount":0,"matchingCycles":[]}`.

## Outcome

- decision: implemented and committed for this slice.
- commit: `d549a3074 refactor(core): decouple codebase investigator config`
- rationale: the target cycle is removed with a single-method local contract and
  no behavior change to model selection, prompt text, or tool list.

## Open Issues

- Do not retry the narrow GeneralistAgent type-only slice without a wider prompt
  ownership plan.
- Keep `EditTool` and `WriteFileTool` config seams as later candidates; they
  have more runtime surface and should not be used as fallback work inside this
  slice.

## Next Step

- This slice is closed. Rerank the next candidate from the clean tree using
  [SESSION_BOOTSTRAP_PROMPT.md](/home/tehbobas/Documents/dev/Codex/gem-cli/docs/process/SESSION_BOOTSTRAP_PROMPT.md).
