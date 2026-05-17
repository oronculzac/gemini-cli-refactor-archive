# Session Handoff: Content Generator Boundary Audit

## Current Slice

Run a process-only audit of the core content-generator/provider boundary.
Classify how model/provider creation, logging/recording wrappers, Code Assist,
and config access currently fit together before any provider/model extraction is
attempted.

## Status

Audit complete. Process-only outcome recorded; no product files were edited.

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

Completed a read-only boundary audit across the scoped content-generation files
and classified ownership without code changes.

Provider/model/config ownership:

- `createContentGeneratorConfig` is the auth-aware provider input builder. It
  currently combines:
  - requested auth mode (`AuthType`),
  - API key source resolution (`GEMINI_API_KEY`, `loadApiKey`),
  - Vertex envs (`GOOGLE_API_KEY`, `GOOGLE_CLOUD_PROJECT`,
    `GOOGLE_CLOUD_LOCATION`),
  - gateway mode behavior and
  - proxy/custom-header pass-through.
- `createContentGenerator` performs runtime provider branching and
  request-shaping:
  - `FakeContentGenerator` when `fakeResponses` is present,
  - `CodeAssistServer` path for Google auth modes
    (`LOGIN_WITH_GOOGLE`/`COMPUTE_ADC`),
  - `GoogleGenAI.models` path for public/Vertex/Gateway modes,
  - request header composition (UA, custom headers, optional bearer API auth),
  - API version/base URL handling,
  - wrapper application (`LoggingContentGenerator` always,
    `RecordingContentGenerator` when `recordResponses` set).
- `Config.refreshAuth` remains the runtime owner of lifecycle transition:
  - it rebuilds both `contentGeneratorConfig` and `contentGenerator`,
  - initializes `BaseLlmClient`,
  - triggers quota/experiments/admin-control fetches through
    `getCodeAssistServer(this)` when Code Assist is active.
- `LoggingContentGenerator` is a pure cross-cutting wrapper:
  - telemetry event shaping,
  - stream/error/trace wrapping,
  - endpoint attribution via `isCodeAssistLike` + runtime env
    (`GOOGLE_CLOUD_LOCATION`) + fallback endpoint.
- `FakeContentGenerator` and `RecordingContentGenerator` are behavior utilities
  only (simulated responses / response persistence), with no provider-policy
  logic.
- `codeAssist.ts` owns the auth-mode gate for Code Assist (`LOGIN_WITH_GOOGLE` /
  `COMPUTE_ADC`) and unwrap logic for `getCodeAssistServer`.
- `server.ts` owns Code Assist transport, billing/conversation telemetry, and
  quota conversion details (not a simple provider client stub).
- `browserAgentFactory.ts` uses `getContentGeneratorConfig()?.authType` as a
  capability gate (vision enablement), not provider creation ownership.
- `chatCompressionService.ts` pulls generator/config references as inputs for
  token-count and model-name logic; it does not define provider semantics.

Decision:

- No safe narrow follow-up is identified in this lane. Provider/model
  construction is tightly coupled to config-level auth/runtime ownership,
  experiments/quota/admin-control flow, and telemetry endpoint logic.

## Validation

- validated for current content generator boundary audit:
  - `npm --workspace @google/gemini-cli-core exec -- vitest run src/core/contentGenerator.test.ts src/code_assist/codeAssist.test.ts --coverage.enabled=false`
    - PASS: 2 files, 33 tests.
  - `npm run build --workspace @google/gemini-cli-core`
    - PASS.
  - `npm run autoresearch:eval:circular`
    - PASS: `PASS: no circular imports found.`
  - `npm run docs:rerank-circular -- --target core/contentGenerator.ts --target core/contentGeneratorTypes.ts --target code_assist/codeAssist.ts --target code_assist/server.ts --target config/config.ts --top 25`
    - PASS: `cycleCount: 0` (`0 new cycles beyond baseline`)
    - `core/contentGenerator.ts`: `matchingCount: 0`, `matchingCycles: []`
    - `core/contentGeneratorTypes.ts`: `matchingCount: 0`, `matchingCycles: []`
    - `code_assist/codeAssist.ts`: `matchingCount: 0`, `matchingCycles: []`
    - `code_assist/server.ts`: `matchingCount: 0`, `matchingCycles: []`
    - `config/config.ts`: `matchingCount: 0`, `matchingCycles: []`
  - `npm run docs:current-slice -- --check --handoff docs/process/SESSION_HANDOFF_2026-05-17_CONTENT_GENERATOR_BOUNDARY_AUDIT.md`
    - PASS.
  - `npm run docs:close-slice -- --json --dirty --handoff docs/process/SESSION_HANDOFF_2026-05-17_CONTENT_GENERATOR_BOUNDARY_AUDIT.md`
    - PASS (`sourceMode: "dirty"`, process-workflow group only).
  - `npm run docs:pre-commit-slice -- --staged --handoff docs/process/SESSION_HANDOFF_2026-05-17_CONTENT_GENERATOR_BOUNDARY_AUDIT.md`
    - PASS.
  - targeted eslint:
    - not applicable: no product files were edited in this process-only audit.

## Workflow Friction

This is a behavior-preserving seam that is currently too coupled for a narrow
contract-first extraction:

- Provider construction and model fallback are now intertwined with
  `Config.refreshAuth`'s broader runtime responsibilities (model availability,
  quota/experiments fetches, admin controls, thought-signature strip handling).
- `CodeAssistServer` is more than a thin model transport; it carries credits and
  conversion workflows that are currently coupled to Code Assist auth path
  semantics.
- `LoggingContentGenerator` endpoint detection is coupled to wrapped-generator
  type checks plus runtime-specific env behavior, so replacing this seam would
  need explicit interface and telemetry contract changes.

## Outcome

No follow-up product slice is ready from this audit.

Park decision:

- Keep `auth/config -> content model/provider` and `CodeAssist` ownership as-is
  in this stage.
- Create a follow-up only after a broader contract-first design explicitly
  accepts changes to:
  - auth/runtime ownership in `config.ts`,
  - request/telemetry contract boundaries, and
  - experiment/quota admin-control side effects.

## Open Issues

- `ContentGenerator` construction is currently colocated with runtime-owned auth
  and post-auth service bootstrap in `config.ts`.
- Any provider extraction that removes Code Assist setup from current seam would
  alter quota/admin-controls behavior.
- Any boundary extraction that rehomes provider selection logic likely
  introduces new dependencies through `config.ts` and is blocked by discard
  criteria.

## Next Step

Lane is classified and parked with blocker evidence. Update
`docs/process/NEXT_SESSION_PROMPT.md` to proceed with the next grouped boundary
audit lane only when an explicit contract-first extraction scope is accepted.
