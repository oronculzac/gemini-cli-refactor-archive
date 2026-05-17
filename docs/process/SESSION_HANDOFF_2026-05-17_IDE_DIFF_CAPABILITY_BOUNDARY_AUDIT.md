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

Completed the boundary audit for core IDE + VSCode companion diff integration
with read-only analysis only; no product files were edited.

Findings:

- Core IDE protocol/runtime seam (`ide-client`, `ide-connection-utils`,
  `detect-ide`, `ideContext`, `types`, `constants`) manages IDE connectivity,
  trust-aware context updates, and diff transport/tool discovery.
- VSCode companion (`ide-server`, `extension`, `open-files-manager`,
  `diff-manager`) owns editor-specific diff presentation, open-file state
  tracking, MCP server lifecycle, and transport exposure.
- `openDiff`/`closeDiff` behavior and context payload contracts are already
  coupled through shared schemas and notifications across both halves; a future
  seam change would touch:
  - `packages/core/src/config/config.ts` (IDE mode + context plumbing),
  - tool runtime behavior (`edit`, `write-file`, confirmation flow),
  - and companion protocol/tool surface expectations.
- No safe grouped follow-up was identified that could be extracted as
  behavior-preserving without broad scope expansion into protocol/tool/runtime
  behavior.

## Validation

- validated for current `IDE Diff Capability Boundary Audit`:

- `npm --workspace @google/gemini-cli-core exec -- vitest run src/ide/ide-client.test.ts src/ide/ide-connection-utils.test.ts src/ide/detect-ide.test.ts src/ide/ideContext.test.ts --coverage.enabled=false`
  - PASS: 4 test files passed; 124 tests passed, 1 skipped.
- `npm --workspace gemini-cli-vscode-ide-companion exec -- vitest run src/diff-manager.test.ts src/ide-server.test.ts src/extension.test.ts src/open-files-manager.test.ts --coverage.enabled=false`
  - FAIL: 3 test files collected; `src/open-files-manager.test.ts` and
    `src/extension.test.ts` passed, while `src/ide-server.test.ts` had 12
    failures and 1 skipped because the server did not start, leaving the mocked
    port unset and environment-variable replacement spy calls absent.
  - Recorded as a parked companion validation blocker for any future IDE/server
    product edit; this process-only audit made no product changes.
- `npm run build --workspace @google/gemini-cli-core`
  - PASS.
- `npm run build --workspace gemini-cli-vscode-ide-companion`
  - PASS.
- Targeted eslint:
  - Not run: no product or test files were edited in this process-only audit.
- `npm run autoresearch:eval:circular`
  - PASS: no circular imports found; 0 new cycles beyond baseline.
- `npm run docs:rerank-circular -- --target ide/ide-client.ts --target ide/ide-connection-utils.ts --target ide/detect-ide.ts --target ide/ideContext.ts --target ide/types.ts --target config/config.ts --top 25`
  - PASS: `cycleCount: 0`.
  - `ide/ide-client.ts`: `matchingCount: 0`, `matchingCycles: []`.
  - `ide/ide-connection-utils.ts`: `matchingCount: 0`, `matchingCycles: []`.
  - `ide/detect-ide.ts`: `matchingCount: 0`, `matchingCycles: []`.
  - `ide/ideContext.ts`: `matchingCount: 0`, `matchingCycles: []`.
  - `ide/types.ts`: `matchingCount: 0`, `matchingCycles: []`.
  - `config/config.ts`: `matchingCount: 0`, `matchingCycles: []`.
- Helper circular evidence:
  - Not applicable: no helper/source file was added, so there is no
    helper-specific circular target to report.
- `npm run docs:current-slice -- --check --handoff docs/process/SESSION_HANDOFF_2026-05-17_IDE_DIFF_CAPABILITY_BOUNDARY_AUDIT.md`
  - PASS: process docs are synchronized with this handoff.
- `npm run docs:close-slice -- --json --dirty --handoff docs/process/SESSION_HANDOFF_2026-05-17_IDE_DIFF_CAPABILITY_BOUNDARY_AUDIT.md`
  - PASS: process-workflow group only; no out-of-scope product drift.
- `npm run docs:pre-commit-slice -- --staged --handoff docs/process/SESSION_HANDOFF_2026-05-17_IDE_DIFF_CAPABILITY_BOUNDARY_AUDIT.md`
  - PASS after staging scoped process docs.

## Workflow Friction

- The VSCode companion focused command is not green in this environment:
  `src/ide-server.test.ts` never observes the server start, so port-dependent
  assertions fail before request handling can be exercised.
- The collected companion `open-files-manager` and `extension` tests pass, and
  both the core and companion builds pass.
- This failure is treated as a parked validation blocker for future IDE/server
  product work, not a product regression from this process-only audit.
- No safe grouped product follow-up is identified from this audit; any IDE
  diff/server change should start with an explicit architecture lane and
  companion test-repair plan.

## Outcome

No product extraction performed in this lane. IDE boundary is classified as
"ownership-separated but behavior-coupled"; proceed to a broader IDE runtime
seam redesign before introducing diff capability abstractions.

## Open Issues

No direct IDE helper extraction is safe in this slice without broader redesign.
Next decision remains grouped at the integration-seam level.

If product work resumes next, consider a dedicated architecture lane that can:

- introduce/align a shared IDE-capability interface contract,
- redefine extension protocol notifications safely,
- and include full companion test repairs to keep IDE/server behavior stable.

## Next Step

Start the next architecture lane only after this grouped decision is approved in
the same slice taxonomy.
