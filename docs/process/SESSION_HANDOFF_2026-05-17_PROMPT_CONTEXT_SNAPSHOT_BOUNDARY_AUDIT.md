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

Not started.

## Validation

Not run yet for this slice.

## Workflow Friction

Not started.

## Outcome

Not started.

## Open Issues

The next decision must remain grouped. Do not start prompt helper extraction
until this audit identifies a behavior-preserving snapshot or metadata seam with
clear validation coverage.

## Next Step

Run `docs/process/NEXT_SESSION_PROMPT.md continue` to execute the grouped
process-only prompt context snapshot boundary audit, then decide whether one
grouped product follow-up is safe.
