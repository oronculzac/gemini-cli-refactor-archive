# Session Handoff: BaseToolInvocation Hub Audit

## Status

Active. Process setup and runtime hub audit are complete.

## Current Slice

Audit the `BaseToolInvocation` runtime-hub export from
`packages/core/src/tools/tools.ts` and decide whether there is a safe, narrow
owner extraction candidate before any product edit.

## Hypothesis

`BaseToolInvocation` remains one of the largest direct value imports from the
tools runtime hub. A process-only audit should map its current import surface,
identify discard criteria up front, and choose either a narrow extraction lane
or an explicit no-go before touching product code.

## Scope

Writable process scope only:

- `docs/process/ACTIVE_SLICE_SCOPE.json`
- `docs/process/CURRENT_SLICE.md`
- `docs/process/GIT_PREFLIGHT.md`
- `docs/process/NEXT_SESSION_PROMPT.md`
- `docs/process/SESSION_HANDOFF_2026-05-16_BASE_TOOL_INVOCATION_HUB_AUDIT.md`

Read-only product context, if needed:

- `packages/core/src/tools/tools.ts`
- direct `BaseToolInvocation` importers reported by
  `node scripts/autoresearch/eval/map-tools-hub.js`
- likely owner-adjacent files such as
  `packages/core/src/tools/tool-registry.ts`,
  `packages/core/src/tools/memory-invocation.ts`, and
  `packages/core/src/test-utils/mock-tool.ts`

## Out of Scope

Do not edit product code in this slice.

Do not extract helpers or classes speculatively.

Do not change auth, policy, trust, sandbox, MCP, config, `index.ts`, package
exports, browser/IDE, CLI imports, or package split behavior.

## Required Work

1. Inspect the runtime hub map for `BaseToolInvocation` importers.
2. Generate and record the current import map evidence.
3. Define discard criteria before proposing any product slice.
4. Decide whether the next slice should be a product extraction, a narrower
   design audit, or no-go.

## Discard Criteria

Discard or stop any follow-up product extraction if:

- circular imports increase above baseline
- the slice forces new dependencies through `config.ts` or `index.ts`
- the slice expands into auth, policy, sandbox, trust, MCP, browser/IDE, CLI, or
  package split behavior
- the extraction requires broad simultaneous edits across unrelated tool
  families
- direct importers depend on runtime initialization semantics rather than a pure
  contract/abstraction boundary

## Required Validation

Run after recording the audit decision:

```bash
node scripts/autoresearch/eval/map-tools-hub.js
npm run build --workspace @google/gemini-cli-core
npm run autoresearch:eval:circular
npm run docs:rerank-circular -- --target tools/tools.ts --target tools/tool-registry.ts --target tools/memory-invocation.ts --target test-utils/mock-tool.ts --top 25
npm run docs:current-slice -- --check --handoff docs/process/SESSION_HANDOFF_2026-05-16_BASE_TOOL_INVOCATION_HUB_AUDIT.md
npm run docs:close-slice -- --json --dirty --handoff docs/process/SESSION_HANDOFF_2026-05-16_BASE_TOOL_INVOCATION_HUB_AUDIT.md
```

Validation evidence must include `0 new cycles beyond baseline` or the exact
new-cycle metric if it differs.

## Process Closeout

After the audit decision, update:

- `## What Changed`
- `## Validation`
- `## Workflow Friction`
- `## Outcome`
- `## Open Issues`
- `## Next Step`

Then sync process docs:

```bash
npm run docs:current-slice -- --handoff docs/process/SESSION_HANDOFF_2026-05-16_BASE_TOOL_INVOCATION_HUB_AUDIT.md
npm run docs:current-slice -- --check --handoff docs/process/SESSION_HANDOFF_2026-05-16_BASE_TOOL_INVOCATION_HUB_AUDIT.md
npm run docs:close-slice -- --json --dirty --handoff docs/process/SESSION_HANDOFF_2026-05-16_BASE_TOOL_INVOCATION_HUB_AUDIT.md
```

Stage only scoped process files and run:

```bash
npm run docs:pre-commit-slice -- --staged --handoff docs/process/SESSION_HANDOFF_2026-05-16_BASE_TOOL_INVOCATION_HUB_AUDIT.md
```

Suggested commit message if validated:

```bash
docs(process): audit base tool invocation hub
```

## What Changed

- Performed runtime-hub import-map audit for `BaseToolInvocation` via
  `node scripts/autoresearch/eval/map-tools-hub.js`.
- Current importer surface is broad: `BaseToolInvocation` has 33 direct value
  consumers and 37 total direct importers from `tools.ts`, including agent,
  tool, and test modules.
- No product files were edited in this slice; this was a process-only audit.

## Validation

- validated for current BaseToolInvocation runtime-hub audit:
  - `node scripts/autoresearch/eval/map-tools-hub.js`
    - exported `BaseToolInvocation` direct value consumers: `33`
    - total direct importers from hub: `37`
  - `npm run build --workspace @google/gemini-cli-core`
  - `npm run autoresearch:eval:circular` => `PASS: no circular imports found.`
  - `npm run docs:rerank-circular -- --target tools/tools.ts --target tools/tool-registry.ts --target tools/memory-invocation.ts --target test-utils/mock-tool.ts --top 25`
    - `cycleCount: 0` from `live-madge`
    - `matchingCycles: []` for all requested targets
    - `0 new cycles beyond baseline`
  - `npm run docs:current-slice -- --check --handoff docs/process/SESSION_HANDOFF_2026-05-16_BASE_TOOL_INVOCATION_HUB_AUDIT.md`
    (after handoff update)
  - `npm run docs:close-slice -- --json --dirty --handoff docs/process/SESSION_HANDOFF_2026-05-16_BASE_TOOL_INVOCATION_HUB_AUDIT.md`
    (after handoff update)
  - `npm run docs:pre-commit-slice -- --staged --handoff docs/process/SESSION_HANDOFF_2026-05-16_BASE_TOOL_INVOCATION_HUB_AUDIT.md`

## Workflow Friction

- No friction or blocking dependency blockers encountered during the audit.

## Outcome

No product extraction in this slice. `BaseToolInvocation` is too broadly
imported to safely extract a narrow owner boundary without violating the seam
constraints. Decision: no-go for extraction in this slice; defer to a narrower
upstream seam.

## Open Issues

`BaseToolInvocation` has a broad direct import surface and is currently used
across multiple runtime-owned and cross-surface entry points. Re-audit or a more
narrow seam (for example `isTool`/`BaseDeclarativeTool` split by subsystem) is
required before any follow-on extraction.

## Next Step

Create/activate a narrower follow-on handoff focused on a smaller extraction
candidate with a constrained direct-consumer set, then run
`docs/process/NEXT_SESSION_PROMPT.md continue` to process it.
