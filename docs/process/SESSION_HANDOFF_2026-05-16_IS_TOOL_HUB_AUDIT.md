# Session Handoff: isTool Runtime Hub Audit

## Status

Active. Process setup and `isTool` audit are complete.

## Current Slice

Audit the `isTool` runtime-hub export from `packages/core/src/tools/tools.ts`
and decide whether there is a safe, narrow owner extraction candidate before any
product edit.

## Hypothesis

`BaseToolInvocation` remains too broad for direct extraction, but `isTool` has
only 2 direct value consumers (`packages/core/src/utils/tool-utils.ts` and
`packages/core/src/agents/subagent-tool.ts`) and may support a narrower bounded
extraction lane if semantics remain stable.

## Scope

Writable process scope only:

- `docs/process/ACTIVE_SLICE_SCOPE.json`
- `docs/process/CURRENT_SLICE.md`
- `docs/process/GIT_PREFLIGHT.md`
- `docs/process/NEXT_SESSION_PROMPT.md`
- `docs/process/SESSION_HANDOFF_2026-05-16_IS_TOOL_HUB_AUDIT.md`

Read-only product context, if needed:

- `packages/core/src/tools/tools.ts`
- direct `isTool` importers reported by
  `node scripts/autoresearch/eval/map-tools-hub.js`

## Out of Scope

Do not edit product code in this slice.

Do not change auth, policy, trust, sandbox, MCP, config, `index.ts`, package
exports, browser/IDE, CLI imports, or package split behavior.

## Required Work

1. Inspect the runtime hub map for `isTool` importers.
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
- the slice requires broad simultaneous edits across unrelated tool families
- direct importers depend on runtime initialization semantics rather than a pure
  contract/abstraction boundary

## Required Validation

Run after recording the audit decision:

```bash
node scripts/autoresearch/eval/map-tools-hub.js
npm run autoresearch:eval:circular
npm run docs:rerank-circular -- --target tools/tools.ts --target agents/subagent-tool.ts --target utils/tool-utils.ts --top 25
npm run docs:current-slice -- --check --handoff docs/process/SESSION_HANDOFF_2026-05-16_IS_TOOL_HUB_AUDIT.md
npm run docs:close-slice -- --json --dirty --handoff docs/process/SESSION_HANDOFF_2026-05-16_IS_TOOL_HUB_AUDIT.md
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
npm run docs:current-slice -- --handoff docs/process/SESSION_HANDOFF_2026-05-16_IS_TOOL_HUB_AUDIT.md
npm run docs:current-slice -- --check --handoff docs/process/SESSION_HANDOFF_2026-05-16_IS_TOOL_HUB_AUDIT.md
npm run docs:close-slice -- --json --dirty --handoff docs/process/SESSION_HANDOFF_2026-05-16_IS_TOOL_HUB_AUDIT.md
```

Stage only scoped process files and run:

```bash
npm run docs:pre-commit-slice -- --staged --handoff docs/process/SESSION_HANDOFF_2026-05-16_IS_TOOL_HUB_AUDIT.md
```

Suggested commit message if validated:

```bash
docs(process): audit isTool runtime hub
```

## What Changed

Performed a process-only runtime-hub audit for `isTool` after activating this
follow-on handoff.

- `node scripts/autoresearch/eval/map-tools-hub.js` confirms `isTool` has only
  `2` direct value importers.
- One of the direct importers is core runtime
  (`packages/core/src/utils/tool-utils.ts`) and the other is an agent-facing
  module (`packages/core/src/agents/subagent-tool.ts`).
- No product files were edited in this slice.

## Validation

Validated for current isTool runtime-hub audit:

- `node scripts/autoresearch/eval/map-tools-hub.js`
  - `isTool`: direct value consumers `2` (direct importers `2`)
- `npm run autoresearch:eval:circular` => `PASS: no circular imports found.`
- `npm run docs:rerank-circular -- --target tools/tools.ts --target agents/subagent-tool.ts --target utils/tool-utils.ts --top 25`
  - `cycleCount: 0` from `live-madge`
  - target `tools/tools.ts`: `matchingCycles: []`
  - target `agents/subagent-tool.ts`: `matchingCycles: []`
  - target `utils/tool-utils.ts`: `matchingCycles: []`
  - `0 new cycles beyond baseline`
- `npm run docs:current-slice -- --check --handoff docs/process/SESSION_HANDOFF_2026-05-16_IS_TOOL_HUB_AUDIT.md`
- `npm run docs:close-slice -- --json --dirty --handoff docs/process/SESSION_HANDOFF_2026-05-16_IS_TOOL_HUB_AUDIT.md`
- `npm run docs:pre-commit-slice -- --staged --handoff docs/process/SESSION_HANDOFF_2026-05-16_IS_TOOL_HUB_AUDIT.md`

## Workflow Friction

None observed in this process-only audit path.

## Outcome

No extraction executed in this slice. `isTool` has a narrower import surface
than `BaseToolInvocation`, but it spans utility and agent runtime surfaces and
is not ready for direct runtime-owner extraction without a focused design slice.

Recommendation: a follow-up slice should inspect the direct `isTool` call sites
in `packages/core/src/utils/tool-utils.ts` and
`packages/core/src/agents/subagent-tool.ts` before choosing a product edit.

## Open Issues

`isTool` import pressure is lower (`2` consumers), but its current usage crosses
runtime utility and agent paths; extraction sequencing is currently blocked
pending a dedicated design/safety slice.

## Next Step

Open a new executor follow-up focused on `isTool` design safety (direct
call-site behavior, not extraction implementation), then run
`docs/process/NEXT_SESSION_PROMPT.md continue` to execute it.
