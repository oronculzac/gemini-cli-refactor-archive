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
- Product code has not been edited in this preparation commit.

## Validation

- validated for current CodebaseInvestigatorConfig preparation slice:
  - focused test skipped: docs-only preparation commit; product slice has not
    been implemented yet.
  - touched package build skipped: docs-only preparation commit; product slice
    has not been implemented yet.
  - targeted eslint skipped: docs-only preparation commit; product slice has not
    been implemented yet.
  - circular advisory command/result: `npm run autoresearch:eval:circular`
    exited 1 with `68 new circular import cycle(s) detected beyond baseline`.
  - helper-name circular evidence skipped: no new source helper file was added.
  - target-cycle circular evidence before the product edit: live madge target
    check returned
    `{"target":"agents/codebase-investigator.ts + config/config.ts","matchingCount":1}`.

## Outcome

- decision: prepared as the next product slice; do not close as implemented.
- rationale: this is intentionally smaller than the failed GeneralistAgent seam
  and safer than the larger `EditTool` config seam.

## Open Issues

- Do not retry the narrow GeneralistAgent type-only slice without a wider prompt
  ownership plan.
- Keep `EditTool` and `WriteFileTool` config seams as later candidates; they
  have more runtime surface and should not be used as fallback work inside this
  slice.

## Next Step

- Start and implement this slice:
  `npm run docs:start-slice -- --handoff docs/process/SESSION_HANDOFF_2026-05-06_CODEBASE_INVESTIGATOR_CONFIG.md --scope packages/core/src/agents/codebase-investigator.ts --scope packages/core/src/agents/codebase-investigator.test.ts`
