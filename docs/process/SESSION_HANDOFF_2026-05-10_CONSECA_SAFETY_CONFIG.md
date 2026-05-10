# Session Handoff

Preferred compact entrypoint for the next session:

- [CURRENT_SLICE.md](/home/tehbobas/Documents/dev/Codex/gem-cli/docs/process/CURRENT_SLICE.md)

Previous handoff:

- [SESSION_HANDOFF_2026-05-10_SAFETY_CONTEXT_BUILDER_CONTEXT.md](/home/tehbobas/Documents/dev/Codex/gem-cli/docs/process/SESSION_HANDOFF_2026-05-10_SAFETY_CONTEXT_BUILDER_CONTEXT.md)

## Current Slice

- branch: `codex/refactor/main`
- active product repair slice: break the Conseca safety checker config/context
  cycle surface by replacing concrete `AgentLoopContext` and `Config` imports in
  the Conseca safety modules with narrow local contracts
- writable scope:
  - `packages/core/src/safety/conseca/conseca.ts`
  - `packages/core/src/safety/conseca/conseca.test.ts`
  - `packages/core/src/safety/conseca/policy-generator.ts`
  - `packages/core/src/safety/conseca/policy-generator.test.ts`
  - `packages/core/src/safety/conseca/policy-enforcer.ts`
  - `packages/core/src/safety/conseca/policy-enforcer.test.ts`
  - `docs/process/SESSION_HANDOFF_2026-05-10_CONSECA_SAFETY_CONFIG.md`
  - `docs/process/ACTIVE_SLICE_SCOPE.json`
  - `docs/process/CURRENT_SLICE.md`
  - `docs/process/GIT_PREFLIGHT.md`
  - `docs/process/NEXT_SESSION_PROMPT.md`
- discard criteria:
  - focused Conseca tests fail
  - touched package build fails
  - targeted eslint fails
  - live madge still shows any selected Conseca target cycle as nonzero
  - the slice changes policy generation/enforcement prompt contents, schema
    behavior, telemetry event contents, or checker singleton behavior
  - the slice introduces `any` in product code or weakens adjacent prompt/config
    helpers outside the declared scope

## Candidate Analysis

Clean rerank after the Safety ContextBuilder slice reports `51` live madge
cycles from `npm run docs:rerank-circular -- --top 30`.

High-count surfaces still present but not selected:

- `config/config.ts + agents/registry.ts`: known Generalist/registry loop; do
  not retry as a narrow type-only or lazy dynamic-import seam.
- `config/config.ts + agents/subagent-tool.ts`: broad subagent/browser runtime
  chain; reserve for a deliberate runtime extraction slice.
- `config/config.ts + tools/mcp-client-manager.ts`: MCP runtime surface; reserve
  for a deliberate MCP extraction slice.
- `core/client.ts + context/chatCompressionService.ts`: chat-compression/core
  runtime seam; do not repeat the bad config weakening approach.

Selected Conseca probes:

- `safety/conseca/conseca.ts + config/agent-loop-context.ts`: `matchingCount: 4`
- `safety/conseca/conseca.ts + config/config.ts`: `matchingCount: 3`
- `safety/conseca/conseca.ts + safety/conseca/policy-enforcer.ts`:
  `matchingCount: 1`
- `safety/conseca/conseca.ts + safety/conseca/policy-generator.ts`:
  `matchingCount: 1`
- `safety/conseca/conseca.ts`: `matchingCount: 4`

Cause:

- `conseca.ts` imports `AgentLoopContext` but only needs
  `context.config.enableConseca`, the config object passed to policy generation,
  enforcement, and Conseca telemetry logging, plus optional
  `toolRegistry.getFunctionDeclarations()`.
- `conseca.ts`, `policy-generator.ts`, and `policy-enforcer.ts` import concrete
  `Config` even though the policy helpers only need `getContentGenerator()`.
- Those concrete imports pull Conseca back into the broader config/runtime
  graph.

## Fix Plan

1. In `policy-generator.ts`, replace concrete `Config` usage with an exported
   narrow local contract for `getContentGenerator()`.
2. In `policy-enforcer.ts`, replace concrete `Config` usage with an exported
   narrow local contract for `getContentGenerator()`.
3. In `conseca.ts`, replace `AgentLoopContext` and `Config` with local Conseca
   context/config contracts. The config contract should compose only:
   `enableConseca`, the policy helper config contract(s), and the existing
   Conseca telemetry logger config surface.
4. Update Conseca tests to use local contracts instead of concrete `Config`
   casts. Keep all behavioral assertions unchanged.
5. Preserve existing runtime behavior: singleton lifecycle, cached policy reuse,
   trusted tool declaration serialization, policy generation/enforcement calls,
   and Conseca telemetry calls must remain equivalent.

## Next Step

- Start and implement this product slice from the declared scope.

## Validation

- validated for current Conseca safety config handoff:
  - process rerank command: `npm run docs:rerank-circular -- --top 30` exited 0
    and reported `51` live madge cycles.
  - candidate probe command:
    `npm run docs:rerank-circular -- --target safety/conseca/conseca.ts+config/agent-loop-context.ts --target safety/conseca/conseca.ts+config/config.ts --target safety/conseca/conseca.ts+safety/conseca/policy-enforcer.ts --target safety/conseca/conseca.ts+safety/conseca/policy-generator.ts --target safety/conseca/conseca.ts --top 10`
    exited 0 and reported the selected target counts above.

Expected product validation after implementation:

- `npm --workspace @google/gemini-cli-core exec -- vitest run src/safety/conseca/conseca.test.ts src/safety/conseca/policy-generator.test.ts src/safety/conseca/policy-enforcer.test.ts --coverage.enabled=false`
- `npm run build --workspace @google/gemini-cli-core`
- `npm --workspace @google/gemini-cli-core exec -- eslint src/safety/conseca/conseca.ts src/safety/conseca/conseca.test.ts src/safety/conseca/policy-generator.ts src/safety/conseca/policy-generator.test.ts src/safety/conseca/policy-enforcer.ts src/safety/conseca/policy-enforcer.test.ts --max-warnings 0`
- `npm run autoresearch:eval:circular`
- `npm run docs:rerank-circular -- --target safety/conseca/conseca.ts+config/agent-loop-context.ts --target safety/conseca/conseca.ts+config/config.ts --target safety/conseca/conseca.ts+safety/conseca/policy-enforcer.ts --target safety/conseca/conseca.ts+safety/conseca/policy-generator.ts --target safety/conseca/conseca.ts --top 10`

## What Changed

- Created this process-only handoff from a clean rerank.
- Selected the Conseca safety config/context seam as the next small product
  slice, avoiding broader Generalist, subagent/browser, MCP, and core runtime
  candidates.

## Outcome

- decision: Use the Conseca local-contract slice as the next candidate.
- rationale: It has a contained safety-module scope, clear focused tests, and a
  possible four-cycle payoff without crossing into blocked runtime surfaces.

## Open Issues

- Do not retry the narrow GeneralistAgent type-only slice or the lazy dynamic
  import registry slice; both left target matches nonzero.
- Do not retry the bad Chat Compression Config approach that weakens
  `core/prompts.ts` or `utils/environmentContext.ts` to `any`; that attempt did
  not achieve target zero-match.
- Keep the subagent/browser runtime chain and MCP manager seam for deliberate
  runtime extraction slices.
