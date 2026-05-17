# Session Handoff: Prompt Context Snapshot Boundary Audit

## Current Slice

Audit prompt context ownership as one grouped process-only lane across prompt
rendering, prompt providers, snippets, MCP prompt handling, config inputs, and
tool-registry/tool metadata inputs.

## Status

Active. Grouped process-only audit selected; no product files are writable in
this slice.

## Context

The direct runtime-hub and tool-contribution lanes are parked because no safe
grouped product extraction is available without a broader ownership redesign.
The Pi reference identifies prompt construction as a high-value boundary:
prompts should be built from a stable context snapshot and selected
tool/capability metadata rather than direct pulls across config, tools, skills,
agents, plan mode, MCP identity, sandbox, git state, memory, and feature flags.

Current prompt behavior appears spread across core prompt rendering, prompt
provider orchestration, snippets, MCP prompt surfaces, config-owned state, and
tool registry metadata. This slice should map those inputs as a grouped boundary
before any product implementation is proposed.

This advances the Pi-aligned prompt/context boundary while preserving prompt
text behavior, custom prompt overrides, `GEMINI_SYSTEM_MD`, MCP guidance,
sandbox/approval guidance, tool snippets, memory behavior, config behavior, and
package-public behavior.

## Goal

Classify current prompt context inputs and decide whether one grouped,
behavior-preserving follow-up can introduce a `PromptContextSnapshot`-style
contract or metadata seam. If not, record the blockers and stop this lane until
a broader prompt redesign is explicitly approved.

## Allowed Product Scope

Read-only product context only:

- `packages/core/src/core/prompts.ts`
- `packages/core/src/prompts/promptProvider.ts`
- `packages/core/src/prompts/snippets.ts`
- `packages/core/src/prompts/snippets.legacy.ts`
- `packages/core/src/prompts/utils.ts`
- `packages/core/src/prompts/mcp-prompts.ts`
- `packages/core/src/prompts/prompt-registry.ts`
- `packages/core/src/config/config.ts`
- `packages/core/src/tools/tool-registry.ts`
- `packages/core/src/tools/mcp-tool.ts`
- `packages/core/src/tools/tools.ts`

No product file is writable in this slice.

## Allowed Process Scope

- `docs/process/ACTIVE_SLICE_SCOPE.json`
- `docs/process/CURRENT_SLICE.md`
- `docs/process/GIT_PREFLIGHT.md`
- `docs/process/NEXT_SESSION_PROMPT.md`
- `docs/process/SESSION_HANDOFF_2026-05-17_PROMPT_CONTEXT_SNAPSHOT_BOUNDARY_AUDIT.md`

## Explicit Non-Scope

Do not edit product code in this slice.

Do not change prompt output, system prompt overrides, `GEMINI_SYSTEM_MD`, MCP
prompts/guidance, sandbox/approval guidance, tool snippets, memory behavior,
skill behavior, agent behavior, config behavior, package-public exports, or CLI
behavior.

Do not move prompt rendering, prompt provider implementation, MCP prompt
handling, tool registry behavior, config ownership, or runtime tool classes in
this slice.

## Required Implementation Notes

- Classify prompt inputs into coherent groups:
  - static base prompt rendering,
  - prompt-provider orchestration inputs,
  - tool snippet and tool metadata inputs,
  - MCP prompt/tool identity inputs,
  - memory and context-file inputs,
  - sandbox/approval/plan-mode/git/model feature inputs,
  - config-owned override and feature-flag inputs.
- Identify whether a snapshot contract can be introduced without changing output
  or requiring new dependencies through `config.ts` or `index.ts`.
- Prefer one future grouped product slice over several helper-only prompt
  micro-slices.
- Treat prompt text stability as behavior; do not propose changes without
  focused snapshot tests.
- If no safe product follow-up exists, record why and choose a different
  graph-pressure lane.

## Discard Criteria

Discard any follow-up product edit if:

- circular imports increase above baseline
- the proposal changes prompt text, prompt selection, custom override behavior,
  MCP guidance, sandbox/approval guidance, memory behavior, skills, agents, or
  tool snippets
- the proposal requires new dependency flow through `config.ts` or `index.ts`
- the proposal touches CLI/UI prompt rendering or extension install/update
  behavior
- the proposal is only a micro helper extraction that does not clarify a grouped
  prompt-context boundary

## Required Validation

Run after recording the grouped audit decision:

```bash
npm run build --workspace @google/gemini-cli-core
npm run autoresearch:eval:circular
npm run docs:rerank-circular -- --target core/prompts.ts --target prompts/promptProvider.ts --target prompts/snippets.ts --target prompts/mcp-prompts.ts --target config/config.ts --target tools/tool-registry.ts --top 25
npm run docs:current-slice -- --check --handoff docs/process/SESSION_HANDOFF_2026-05-17_PROMPT_CONTEXT_SNAPSHOT_BOUNDARY_AUDIT.md
npm run docs:close-slice -- --json --dirty --handoff docs/process/SESSION_HANDOFF_2026-05-17_PROMPT_CONTEXT_SNAPSHOT_BOUNDARY_AUDIT.md
```

Validation evidence must include `0 new cycles beyond baseline` or the exact
new-cycle metric if it differs, plus per-target `matchingCount: 0`,
`matchingCycles: []` evidence for the rerank targets.

## Process Closeout

After the grouped audit decision, update:

- `## What Changed`
- `## Validation`
- `## Workflow Friction`
- `## Outcome`
- `## Open Issues`
- `## Next Step`

Then sync process docs:

```bash
npm run docs:current-slice -- --handoff docs/process/SESSION_HANDOFF_2026-05-17_PROMPT_CONTEXT_SNAPSHOT_BOUNDARY_AUDIT.md
npm run docs:current-slice -- --check --handoff docs/process/SESSION_HANDOFF_2026-05-17_PROMPT_CONTEXT_SNAPSHOT_BOUNDARY_AUDIT.md
npm run docs:close-slice -- --json --dirty --handoff docs/process/SESSION_HANDOFF_2026-05-17_PROMPT_CONTEXT_SNAPSHOT_BOUNDARY_AUDIT.md
```

Stage only scoped process files and run:

```bash
npm run docs:pre-commit-slice -- --staged --handoff docs/process/SESSION_HANDOFF_2026-05-17_PROMPT_CONTEXT_SNAPSHOT_BOUNDARY_AUDIT.md
```

Suggested commit message if validated:

```bash
docs(process): audit prompt context snapshot boundary
```

## What Changed

Completed a grouped, behavior-preserving boundary audit across:

- static prompt composition (`core/prompts.ts`, `snippets.ts`,
  `prompts.legacy.ts`, `prompts.utils.ts`),
- prompt-provider orchestration (`promptProvider.ts`),
- MCP prompt registry handling (`prompt-registry.ts`, `mcp-prompts.ts`,
  `mcp-client.ts`, `mcp-client-manager.ts`),
- config-owned input ownership (`config.ts`), and
- tool metadata exposure (`tool-registry.ts`, `tools.ts`, `mcp-tool.ts`).

Findings:

- Prompt text behavior is assembled from a live set of runtime inputs:
  environment (`GEMINI_SYSTEM_MD`, `GEMINI_WRITE_SYSTEM_MD`, `GEMINI_PROMPT_*`,
  `SANDBOX`), model capability (`supportsModernFeatures` / preview model flags),
  runtime approval mode, and feature flags in `config`.
- Tool inputs flow through `tool-registry` state (`getAllToolNames`,
  `getAllTools`) and include active/excluded-state behavior plus MCP naming
  behavior via `DiscoveredMCPTool`; this output is re-used in both core prompt
  sections and prompt substitution.
- MCP prompt identity is lifecycle-managed in `mcp-client` and shared via
  `PromptRegistry`, with registration/removal tied to MCP connect/disconnect and
  refresh loops.
- Memory/context-file behavior is split across `getAllGeminiMdFilenames`,
  `renderUserMemory`, topic narration injection, and `userMemory` transport from
  `config`.
- Config-owned override and capability data currently live as direct, coupled
  pulls from a large `PromptProviderContext` read off `config`.

## Validation

- validated for current `Prompt Context Snapshot Boundary Audit`:
  - `npm --workspace @google/gemini-cli-core exec -- vitest run src/prompts/promptProvider.test.ts src/core/prompts.test.ts --coverage.enabled=false`
    passed.
    - 2 test files, 81 tests passed.
  - `npm run build --workspace @google/gemini-cli-core` passed.
  - `npm run autoresearch:eval:circular` passed with
    `0 new cycles beyond baseline` (`PASS: no circular imports found.`).
  - `npm run docs:rerank-circular -- --target core/prompts.ts --target prompts/promptProvider.ts --target prompts/snippets.ts --target prompts/mcp-prompts.ts --target config/config.ts --target tools/tool-registry.ts --top 25`
    - `cycleCount: 0` (`0 new cycles beyond baseline`)
    - `core/prompts.ts`: `matchingCount: 0`, `matchingCycles: []`
    - `prompts/promptProvider.ts`: `matchingCount: 0`, `matchingCycles: []`
    - `prompts/snippets.ts`: `matchingCount: 0`, `matchingCycles: []`
    - `prompts/mcp-prompts.ts`: `matchingCount: 0`, `matchingCycles: []`
    - `config/config.ts`: `matchingCount: 0`, `matchingCycles: []`
    - `tools/tool-registry.ts`: `matchingCount: 0`, `matchingCycles: []`
  - `npm run docs:current-slice -- --check --handoff docs/process/SESSION_HANDOFF_2026-05-17_PROMPT_CONTEXT_SNAPSHOT_BOUNDARY_AUDIT.md`
    passed.
  - `npm run docs:close-slice -- --json --dirty --handoff docs/process/SESSION_HANDOFF_2026-05-17_PROMPT_CONTEXT_SNAPSHOT_BOUNDARY_AUDIT.md`
    passed.
  - `npm run docs:pre-commit-slice -- --staged --handoff docs/process/SESSION_HANDOFF_2026-05-17_PROMPT_CONTEXT_SNAPSHOT_BOUNDARY_AUDIT.md`
    passed.
  - targeted eslint was not applicable: process-only docs audit, no
    product/package files were edited.
  - helper-name circular evidence skipped: no new helper/source file was added.

## Workflow Friction

High coupling remains across `config.ts`, `tool-registry.ts`,
`promptProvider.ts`, `prompt-registry.ts`, and MCP lifecycle code
(`mcp-client.ts`/`mcp-client-manager.ts`):

- prompt behavior depends on active tool registry state, plan/approval mode,
  memory context, active MCP prompts/tools state, and per-feature/section flags.
- MCP prompt lifecycle is currently coupled to registry refresh and disconnect
  logic.
- `GEMINI_SYSTEM_MD`, environment substitution variables, and plan mode prompt
  assembly all mutate observable prompt output in one pass, which makes
  incremental extraction high-risk without a broader contract-first redesign.

## Outcome

No grouped product edits were made. The audit identifies a coherent ownership
graph but no behavior-preserving single-slice follow-up that avoids broad
ownership changes (especially around `config.ts`, MCP registry lifecycle, and
prompt text surface).

Decision: park this lane after classification. Continue with a higher-level,
contract-first prompt-context design slice only when a stable ownership/review
decision explicitly approves changing these coupled seams.

## Open Issues

The next decision must remain grouped: avoid micro helper extraction in this
lane. The next safe follow-up requires explicit contract-first approval across:

- prompt input snapshot shape (`PromptProviderContext` + feature/memory/tool/MCP
  inputs),
- MCP prompt-tool lifetime handoff, and
- `config`-owned orchestration boundaries.

## Next Step

Complete the slice closeout for this audit (`docs:current-slice --check`,
`docs:close-slice --json --dirty`), then re-rank the next grouped boundary lane
once a contract-first design request is in scope.
