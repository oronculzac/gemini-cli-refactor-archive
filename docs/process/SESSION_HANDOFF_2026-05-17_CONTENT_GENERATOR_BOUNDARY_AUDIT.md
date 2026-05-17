# Session Handoff: Content Generator Boundary Audit

## Current Slice

Run a process-only audit of the core content-generator/provider boundary.
Classify how model/provider creation, logging/recording wrappers, Code Assist,
and config access currently fit together before any provider/model extraction is
attempted.

## Status

Ready.

## Context

The terminal lifecycle lane is parked, and the core tool-runtime graph-pressure
lane is parked pending broader ownership redesign. The next Pi-aligned lane is
the provider/model boundary: Pi separates provider API concerns into a dedicated
package shape, while this repo still routes content-generator creation and model
provider behavior through core/config/code-assist seams.

This slice is deliberately process-only. Auth behavior is sensitive and must
stay stable; the goal is to classify ownership and identify whether a later
contract-first provider boundary is safe, not to move code now.

## Goal

- Map the current `ContentGenerator` creation and wrapper flow.
- Classify ownership between provider/model contracts, auth/config inputs,
  logging/recording/fake generators, and Code Assist server behavior.
- Identify one safe follow-up only if there is a narrow contract-first seam that
  does not change auth, policy, quota, model fallback, or request behavior.
- Otherwise close process-only with a parked/blocker rationale.

## Allowed Product Scope

Read-only for this audit:

- `packages/core/src/core/contentGenerator.ts`
- `packages/core/src/core/contentGeneratorTypes.ts`
- `packages/core/src/core/contentGenerator.test.ts`
- `packages/core/src/core/loggingContentGenerator.ts`
- `packages/core/src/core/recordingContentGenerator.ts`
- `packages/core/src/core/fakeContentGenerator.ts`
- `packages/core/src/code_assist/codeAssist.ts`
- `packages/core/src/code_assist/codeAssist.test.ts`
- `packages/core/src/code_assist/server.ts`
- `packages/core/src/config/config.ts`
- `packages/core/src/config/types.ts`
- `packages/core/src/agents/browser/browserAgentFactory.ts`
- `packages/core/src/context/chatCompressionService.ts`

## Allowed Process Scope

- `docs/process/ACTIVE_SLICE_SCOPE.json`
- `docs/process/CURRENT_SLICE.md`
- `docs/process/GIT_PREFLIGHT.md`
- `docs/process/NEXT_SESSION_PROMPT.md`
- `docs/process/SESSION_HANDOFF_2026-05-17_CONTENT_GENERATOR_BOUNDARY_AUDIT.md`

## Explicit Non-Scope

- Do not edit product code in this slice.
- Do not change auth selection, OAuth, API key, Vertex/ADC, Code Assist,
  policy/trust/sandbox behavior, model fallback, quota handling, request
  generation, telemetry, or recording behavior.
- Do not touch tool runtime, MCP, browser behavior beyond read-only
  classification, CLI terminal code, package management, VSCode companion, or
  protected surfaces.
- Do not create a new provider package or public API in this audit.

## Required Implementation Notes

- Start by reading the allowed product files needed to classify the boundary.
- Treat auth/config as inputs to preserve, not as extraction targets.
- Prefer a contract-first follow-up only if it can be scoped to type/interface
  ownership without changing runtime behavior.
- If a follow-up product slice is selected, create a separate handoff with exact
  writable product scope; do not implement it in this audit.

## Discard Criteria

Discard any follow-up candidate if it would:

- alter auth, provider selection, quota/model fallback, or request behavior;
- require moving Code Assist server behavior or auth setup in the same slice;
- add dependencies through `packages/core/src/index.ts` or broaden `config.ts`;
- touch policy, trust, sandbox, MCP, browser runtime behavior, or package
  management;
- increase circular imports beyond baseline.

## Required Validation

- `npm --workspace @google/gemini-cli-core exec -- vitest run src/core/contentGenerator.test.ts src/code_assist/codeAssist.test.ts --coverage.enabled=false`
- `npm run build --workspace @google/gemini-cli-core`
- `npm run autoresearch:eval:circular`
- `npm run docs:rerank-circular -- --target core/contentGenerator.ts --target core/contentGeneratorTypes.ts --target code_assist/codeAssist.ts --target code_assist/server.ts --target config/config.ts --top 25`
- `npm run docs:current-slice -- --check --handoff docs/process/SESSION_HANDOFF_2026-05-17_CONTENT_GENERATOR_BOUNDARY_AUDIT.md`
- `npm run docs:close-slice -- --json --dirty --handoff docs/process/SESSION_HANDOFF_2026-05-17_CONTENT_GENERATOR_BOUNDARY_AUDIT.md`
- `npm run docs:pre-commit-slice -- --staged --handoff docs/process/SESSION_HANDOFF_2026-05-17_CONTENT_GENERATOR_BOUNDARY_AUDIT.md`

If product files are edited despite the default process-only plan, also run
targeted eslint for every touched file and add helper/source circular evidence.

## Process Closeout

- Fill in What Changed, Validation, Workflow Friction, Outcome, Open Issues, and
  Next Step.
- Run the docs current/check/close/pre-commit flow against this handoff.
- Commit process-only audit results as
  `docs(process): audit content generator boundary`.
- If a safe follow-up product slice is identified, create and commit a separate
  handoff setup before implementation.

## What Changed

Not started.

## Validation

Not run.

## Workflow Friction

None yet.

## Outcome

Pending.

## Open Issues

- It is not yet known whether provider/model contracts can be narrowed without
  touching auth/config runtime behavior.

## Next Step

Run the process-only content generator boundary audit from
`docs/process/NEXT_SESSION_PROMPT.md`, classify provider/model/auth/config
ownership, and either create one explicit contract-first follow-up handoff or
park the lane with recorded blocker evidence.
