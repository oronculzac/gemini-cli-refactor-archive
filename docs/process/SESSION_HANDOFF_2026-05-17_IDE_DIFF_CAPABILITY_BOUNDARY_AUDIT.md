# Session Handoff: IDE Diff Capability Boundary Audit

## Current Slice

Audit the IDE/diff capability boundary as one grouped process-only lane across
core IDE contracts, IDE connection/detection utilities, and the VSCode companion
diff/server implementation.

## Status

Active. Grouped process-only audit selected; no product files are writable in
this slice.

## Context

The prompt-context lane is parked until explicit contract-first approval exists.
The next Pi-aligned boundary with a coherent grouped seam is IDE integration:
core owns generic IDE client/protocol concepts while the VSCode companion owns
VSCode-specific server, diff, and open-file behavior.

Current IDE behavior spans core client/connection/detection/context modules and
the companion extension/server/diff manager. Before any extraction, this slice
should classify the boundary and decide whether a future grouped product slice
can introduce or clarify a narrow `IdeDiffClient`/IDE capability contract
without changing behavior.

This advances the Pi-aligned CLI/UI/editor boundary while preserving workspace
trust, connection validation, diff accept/cancel behavior, open-file behavior,
VSCode companion behavior, config behavior, and package-public behavior.

## Goal

Classify the IDE/diff ownership boundary and decide whether one grouped,
behavior-preserving follow-up can introduce or clarify a stable IDE capability
contract. If not, record the blockers and stop this lane until a broader IDE
integration redesign is explicitly scoped.

## Allowed Product Scope

Read-only product context only:

- `packages/core/src/ide/ide-client.ts`
- `packages/core/src/ide/ide-connection-utils.ts`
- `packages/core/src/ide/detect-ide.ts`
- `packages/core/src/ide/ideContext.ts`
- `packages/core/src/ide/types.ts`
- `packages/core/src/ide/constants.ts`
- `packages/core/src/ide/ide-installer.ts`
- `packages/core/src/config/config.ts`
- `packages/vscode-ide-companion/src/diff-manager.ts`
- `packages/vscode-ide-companion/src/ide-server.ts`
- `packages/vscode-ide-companion/src/extension.ts`
- `packages/vscode-ide-companion/src/open-files-manager.ts`

No product file is writable in this slice.

## Allowed Process Scope

- `docs/process/ACTIVE_SLICE_SCOPE.json`
- `docs/process/CURRENT_SLICE.md`
- `docs/process/GIT_PREFLIGHT.md`
- `docs/process/NEXT_SESSION_PROMPT.md`
- `docs/process/SESSION_HANDOFF_2026-05-17_IDE_DIFF_CAPABILITY_BOUNDARY_AUDIT.md`

## Explicit Non-Scope

Do not edit product code in this slice.

Do not change IDE connection behavior, workspace trust behavior, diff
open/accept/cancel behavior, open-file tracking, VSCode extension behavior,
config behavior, terminal/editor behavior, MCP behavior, tool runtime behavior,
package-public exports, or CLI behavior.

Do not move core IDE modules, VSCode companion modules, editor utilities, config
ownership, or protocol exports in this slice.

## Required Implementation Notes

- Classify IDE integration into coherent groups:
  - core IDE protocol/types and constants,
  - core IDE client and connection utilities,
  - IDE detection and installer behavior,
  - IDE context normalization/transport,
  - VSCode companion server and extension activation,
  - VSCode diff/open-files behavior.
- Identify whether a future `IdeDiffClient` or IDE capability contract can be
  introduced without changing behavior.
- Treat diff accept/cancel, workspace trust, and connection validation as
  behavior-sensitive.
- Prefer one future grouped product slice over multiple helper-only IDE
  micro-slices.
- If no safe product follow-up exists, record why and choose a different
  graph-pressure lane.

## Discard Criteria

Discard any follow-up product edit if:

- circular imports increase above baseline
- the proposal changes IDE connection, trust, diff accept/cancel, open-file,
  VSCode companion, config, CLI, or package-public behavior
- the proposal requires new dependency flow through `config.ts` or `index.ts`
- the proposal mixes IDE boundary work with terminal rendering, prompt, tool
  runtime, MCP, or edit-tool behavior changes
- the proposal is only a micro helper extraction that does not clarify the
  grouped IDE capability boundary

## Required Validation

Run after recording the grouped audit decision:

```bash
npm --workspace @google/gemini-cli-core exec -- vitest run src/ide/ide-client.test.ts src/ide/ide-connection-utils.test.ts src/ide/detect-ide.test.ts src/ide/ideContext.test.ts --coverage.enabled=false
npm --workspace gemini-cli-vscode-ide-companion exec -- vitest run src/diff-manager.test.ts src/ide-server.test.ts src/extension.test.ts src/open-files-manager.test.ts --coverage.enabled=false
npm run build --workspace @google/gemini-cli-core
npm run build --workspace gemini-cli-vscode-ide-companion
npm run autoresearch:eval:circular
npm run docs:rerank-circular -- --target ide/ide-client.ts --target ide/ide-connection-utils.ts --target ide/detect-ide.ts --target ide/ideContext.ts --target ide/types.ts --target config/config.ts --top 25
npm run docs:current-slice -- --check --handoff docs/process/SESSION_HANDOFF_2026-05-17_IDE_DIFF_CAPABILITY_BOUNDARY_AUDIT.md
npm run docs:close-slice -- --json --dirty --handoff docs/process/SESSION_HANDOFF_2026-05-17_IDE_DIFF_CAPABILITY_BOUNDARY_AUDIT.md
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
npm run docs:current-slice -- --handoff docs/process/SESSION_HANDOFF_2026-05-17_IDE_DIFF_CAPABILITY_BOUNDARY_AUDIT.md
npm run docs:current-slice -- --check --handoff docs/process/SESSION_HANDOFF_2026-05-17_IDE_DIFF_CAPABILITY_BOUNDARY_AUDIT.md
npm run docs:close-slice -- --json --dirty --handoff docs/process/SESSION_HANDOFF_2026-05-17_IDE_DIFF_CAPABILITY_BOUNDARY_AUDIT.md
```

Stage only scoped process files and run:

```bash
npm run docs:pre-commit-slice -- --staged --handoff docs/process/SESSION_HANDOFF_2026-05-17_IDE_DIFF_CAPABILITY_BOUNDARY_AUDIT.md
```

Suggested commit message if validated:

```bash
docs(process): audit ide diff capability boundary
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

The next decision must remain grouped. Do not start IDE helper extraction until
this audit identifies a behavior-preserving capability seam with focused
validation coverage.

## Next Step

Run `docs/process/NEXT_SESSION_PROMPT.md continue` to execute the grouped
process-only IDE diff capability boundary audit, then decide whether one grouped
product follow-up is safe.
