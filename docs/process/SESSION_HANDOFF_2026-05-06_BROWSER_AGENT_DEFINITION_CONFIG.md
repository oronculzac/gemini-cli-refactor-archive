# Session Handoff

Preferred compact entrypoint for the next session:

- [CURRENT_SLICE.md](/home/tehbobas/Documents/dev/Codex/gem-cli/docs/process/CURRENT_SLICE.md)

Previous handoff:

- [SESSION_HANDOFF_2026-05-06_NEXT_PROMPT_OPEN_ISSUES.md](/home/tehbobas/Documents/dev/Codex/gem-cli/docs/process/SESSION_HANDOFF_2026-05-06_NEXT_PROMPT_OPEN_ISSUES.md)

## Current Slice

- branch: `codex/refactor/main`
- active product repair slice: break the
  `config/config.ts -> agents/registry.ts -> agents/browser/browserAgentDefinition.ts`
  cycle by removing the `BrowserAgentDefinition` dependency on concrete `Config`
- writable scope:
  - `packages/core/src/agents/browser/browserAgentDefinition.ts`
  - `packages/core/src/agents/browser/browserAgentFactory.test.ts`
  - `docs/process/SESSION_HANDOFF_2026-05-06_BROWSER_AGENT_DEFINITION_CONFIG.md`
  - `docs/process/ACTIVE_SLICE_SCOPE.json`
  - `docs/process/CURRENT_SLICE.md`
  - `docs/process/GIT_PREFLIGHT.md`
  - `docs/process/NEXT_SESSION_PROMPT.md`
- discard criteria:
  - focused browser-agent tests fail
  - touched package build fails
  - targeted eslint fails
  - live madge still shows
    `agents/browser/browserAgentDefinition.ts + config/config.ts` in a cycle
  - the slice changes browser prompt text, browser tool wiring, model-selection
    behavior, browser manager behavior, runtime-hub exports, auth, policy,
    trust, sandbox, or MCP behavior

## Candidate Analysis

Clean tree after `dfbad581b` reports
`67 new circular import cycle(s) detected beyond baseline` from
`npm run autoresearch:eval:circular`.

The highest-count GeneralistAgent seam remains blocked for a narrow type-only
slice. The previous local-context edit removed one direct type edge but left the
cycle web through prompt construction and did not satisfy target-cycle evidence.

Safer rerank candidate:

- `agents/browser/browserAgentDefinition.ts + config/config.ts`: live madge
  target check returned
  `{"target":"agents/browser/browserAgentDefinition.ts + config/config.ts","matchingCount":1,"matchingCycles":[["config/config.ts","agents/registry.ts","agents/browser/browserAgentDefinition.ts"]]}`

Cause:

- `BrowserAgentDefinition` imports concrete `Config` but only needs
  `getModel()`, model capability context for `isPreviewModel()`, and
  `getBrowserAgentConfig().customConfig.allowedDomains`.
- `Config` imports `AgentRegistry`, and `AgentRegistry` imports
  `BrowserAgentDefinition`, forming a direct registration cycle.

## Fix Plan

1. In `packages/core/src/agents/browser/browserAgentDefinition.ts`, remove the
   type import from `../../config/config.js`.
2. Add a file-local structural contract such as:
   `type BrowserAgentDefinitionConfig = ModelCapabilityContext & { getModel(): string; getBrowserAgentConfig(): { customConfig: { allowedDomains?: string[] } } };`
3. Change `BrowserAgentDefinition(config: Config, ...)` to use the local
   contract.
4. Preserve the existing `isPreviewModel(config.getModel(), config)` behavior by
   importing only the leaf `ModelCapabilityContext` type from
   `../../config/models.js`.
5. Update the direct browser-agent test only if TypeScript requires narrower
   fake config typing.
6. Validate with focused browser-agent tests, package build, targeted eslint,
   `npm run autoresearch:eval:circular`, and live madge zero-match evidence for
   `agents/browser/browserAgentDefinition.ts + config/config.ts`.

## What Changed

- Reranked from a clean tree after the compact-prompt open-issues repair.
- Selected the browser-agent definition config seam because it is the smallest
  safe follow-on and avoids the blocked GeneralistAgent prompt-ownership
  redesign.

## Validation

- Pending.

## Outcome

- Pending.

## Open Issues

- Do not retry the narrow GeneralistAgent type-only slice. A real fix there
  needs a wider prompt ownership plan around `core/prompts.ts`,
  `prompts/promptProvider.ts`, and `config/agent-loop-context.ts`.
- Keep `EditTool` and `WriteFileTool` config seams as later candidates; they
  have more runtime surface than this browser-agent definition slice.

## Next Step

- Start this product slice with the declared scope and implement the
  `BrowserAgentDefinitionConfig` local contract.
