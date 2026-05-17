# Session Handoff: Tool Contribution Boundary Audit

## Current Slice

Audit the tool contribution boundary as one grouped process-only lane across
built-in registration, tool registry discovery, MCP-discovered tools, subagent
tools, and extension loading context.

## Status

Active. Grouped process-only audit selected; no product files are writable in
this slice.

## Context

The direct `tools.ts` runtime-hub consumer cluster lane is parked because no
grouped product extraction is safe without a broader ownership redesign. The
next Pi-aligned step is not another runtime-export micro-slice; it is to map the
contribution boundary that could eventually let built-ins, command-discovered
tools, MCP tools, subagent tools, and future package/extension tools register
through explicit metadata and contributor contracts.

Current core setup still centralizes several concerns:

- `config/config.ts` composes built-in tool registration and subagent tool
  registration.
- `tools/tool-registry.ts` stores registered tools, command-discovered tools,
  and MCP tools.
- `tools/definitions/coreTools.ts` owns built-in declaration surfaces.
- `tools/mcp-tool.ts` wraps MCP callable tools with policy/trust/confirmation
  behavior.
- `agents/subagent-tool.ts` and `agents/subagent-tool-wrapper.ts` contribute
  agent-backed tools.
- `utils/extensionLoader.ts` is nearby extension lifecycle context but must not
  be mixed with install UI or CLI extension management in this slice.

This advances the Pi-aligned extension/tool-registration boundary while
preserving MCP, policy, trust, sandbox, confirmation, config, and package-public
behavior.

## Goal

Classify the current tool contribution paths and decide whether one grouped,
behavior-preserving product follow-up can introduce a narrow contribution
contract or metadata seam. If not, record the blocker and stop this lane until a
broader redesign is explicitly scoped.

## Allowed Product Scope

Read-only product context only:

- `packages/core/src/config/config.ts`
- `packages/core/src/tools/tool-registry.ts`
- `packages/core/src/tools/definitions/coreTools.ts`
- `packages/core/src/tools/mcp-tool.ts`
- `packages/core/src/tools/mcp-utils.ts`
- `packages/core/src/tools/tool-names.ts`
- `packages/core/src/agents/subagent-tool.ts`
- `packages/core/src/agents/subagent-tool-wrapper.ts`
- `packages/core/src/agents/browser/mcpToolWrapper.ts`
- `packages/core/src/utils/extensionLoader.ts`
- `packages/core/src/tools/tools.ts`

No product file is writable in this slice.

## Allowed Process Scope

- `docs/process/ACTIVE_SLICE_SCOPE.json`
- `docs/process/CURRENT_SLICE.md`
- `docs/process/GIT_PREFLIGHT.md`
- `docs/process/NEXT_SESSION_PROMPT.md`
- `docs/process/SESSION_HANDOFF_2026-05-17_TOOL_CONTRIBUTION_BOUNDARY_AUDIT.md`

## Explicit Non-Scope

Do not edit product code in this slice.

Do not change tool registration behavior, MCP behavior, policy/trust behavior,
sandbox behavior, confirmation behavior, subagent behavior, browser/IDE
behavior, config/index behavior, extension install/update behavior, CLI
behavior, package-public exports, or package split behavior.

Do not move MCP implementations, tool registry implementations, built-in tools,
subagent tools, extension loader behavior, or `tools.ts` exports in this slice.

## Required Implementation Notes

- Classify contribution paths into coherent groups:
  - built-in registration from config,
  - command-discovered tools,
  - MCP-discovered tools,
  - subagent tools,
  - browser isolated MCP tools,
  - extension lifecycle context.
- For each group, record ownership, current runtime dependencies, and whether a
  contributor metadata seam could be introduced without behavior changes.
- Prefer one future grouped product slice over several alias-only or helper-only
  micro-slices.
- Treat MCP policy/trust/confirmation behavior as protected.
- Treat CLI extension install/update/consent handling as out of scope.
- If no safe product follow-up exists, record the blocker and choose a different
  graph-pressure lane.

## Discard Criteria

Discard any follow-up product edit if:

- circular imports increase above baseline
- the proposal requires new dependency flow through `config.ts` or `index.ts`
- MCP, policy, trust, sandbox, confirmation, subagent, browser/IDE, config, CLI,
  or package-public behavior would change
- the proposal requires moving built-ins or MCP into packages/extensions before
  a stable contribution contract exists
- the implementation would become a broad package split or CLI
  extension-management rewrite
- the proposal is only a micro-slice that does not reduce a coherent
  contribution cluster

## Required Validation

Run after recording the grouped audit decision:

```bash
node scripts/autoresearch/eval/map-tools-hub.js
npm run build --workspace @google/gemini-cli-core
npm run autoresearch:eval:circular
npm run docs:rerank-circular -- --target config/config.ts --target tools/tool-registry.ts --target tools/definitions/coreTools.ts --target tools/mcp-tool.ts --target agents/subagent-tool.ts --target utils/extensionLoader.ts --top 25
npm run docs:current-slice -- --check --handoff docs/process/SESSION_HANDOFF_2026-05-17_TOOL_CONTRIBUTION_BOUNDARY_AUDIT.md
npm run docs:close-slice -- --json --dirty --handoff docs/process/SESSION_HANDOFF_2026-05-17_TOOL_CONTRIBUTION_BOUNDARY_AUDIT.md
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
npm run docs:current-slice -- --handoff docs/process/SESSION_HANDOFF_2026-05-17_TOOL_CONTRIBUTION_BOUNDARY_AUDIT.md
npm run docs:current-slice -- --check --handoff docs/process/SESSION_HANDOFF_2026-05-17_TOOL_CONTRIBUTION_BOUNDARY_AUDIT.md
npm run docs:close-slice -- --json --dirty --handoff docs/process/SESSION_HANDOFF_2026-05-17_TOOL_CONTRIBUTION_BOUNDARY_AUDIT.md
```

Stage only scoped process files and run:

```bash
npm run docs:pre-commit-slice -- --staged --handoff docs/process/SESSION_HANDOFF_2026-05-17_TOOL_CONTRIBUTION_BOUNDARY_AUDIT.md
```

Suggested commit message if validated:

```bash
docs(process): audit tool contribution boundary
```

## What Changed

Completed grouped process-only inspection of the tool contribution boundary
across:

- built-in registration (`config/config.ts` + `tool-registry.ts` +
  `definitions/coreTools.ts`),
- command discovery hooks (`tool-registry.ts`),
- MCP-discovered tools (`tools/mcp-tool.ts`, `mcp-client.ts`,
  `mcp-client-manager.ts`),
- subagent tools (`agents/subagent-tool.ts`, `subagent-tool-wrapper.ts`),
- browser-isolated MCP wrappers (`agents/browser/mcpToolWrapper.ts`), and
- extension lifecycle context (`utils/extensionLoader.ts`).

No code or tests were edited because no grouped behavior-preserving extraction
can be executed without introducing a broader seam change.

## Validation

- validated for current `Tool Contribution Boundary Audit`:
  - `node scripts/autoresearch/eval/map-tools-hub.js` passed.
    - Hub: `packages/core/src/tools/tools.ts`
    - Export count: 49
    - Direct importing files: 36
    - Direct consumers with hub importers: `BaseToolInvocation` (`value` 33,
      `files=33`) and `isTool` (`value` 2).
  - `npm run build --workspace @google/gemini-cli-core` passed.
  - `npm run autoresearch:eval:circular` passed with
    `0 new cycles beyond baseline` (`PASS: no circular imports found.`).
  - `npm run docs:rerank-circular -- --target config/config.ts --target tools/tool-registry.ts --target tools/definitions/coreTools.ts --target tools/mcp-tool.ts --target agents/subagent-tool.ts --target utils/extensionLoader.ts --top 25`
    - `cycleCount: 0` (`0 new cycles beyond baseline`)
    - `config/config.ts`: `matchingCount: 0`, `matchingCycles: []`
    - `tools/tool-registry.ts`: `matchingCount: 0`, `matchingCycles: []`
    - `tools/definitions/coreTools.ts`: `matchingCount: 0`, `matchingCycles: []`
    - `tools/mcp-tool.ts`: `matchingCount: 0`, `matchingCycles: []`
    - `agents/subagent-tool.ts`: `matchingCount: 0`, `matchingCycles: []`
    - `utils/extensionLoader.ts`: `matchingCount: 0`, `matchingCycles: []`
  - targeted eslint was not applicable: process-only docs audit, no
    product/package files were edited.
  - helper-name circular evidence skipped: no new helper/source file was added.

## Workflow Friction

High coupling remains at `config.ts` orchestrating built-ins + subagent
registration plus policy/context refresh entrypoints in extension loading, which
prevents safe isolated extraction in this lane.

MCP discovery and policy/confirmation behavior are tightly coupled in
`mcp-client(-manager)` and `mcp-tool.ts`, and subagent/browser isolation paths
also carry stable runtime boundaries that would be at risk if split separately.

## Outcome

No grouped product changes were made in this slice. Audit indicates the
contribution surface is cohesive but presently coupled across
config-orchestrated registration, MCP discovery/trust flow, and
subagent/browser/tooling boundaries.

Decision: park this lane after classification and defer a new slice until a
broader contribution contract scope is explicitly approved.

## Open Issues

The next decision must remain grouped. A behavior-preserving product follow-up
would require a larger ownership redesign rather than a micro helper extraction.

No MCP/policy/sandbox/trust or subagent behavior can be touched in this lane
without violating the declared protected boundaries.

## Next Step

The grouped process-only audit is complete and no safe single-slice product
implementation is identified. Next: stop here, run standard slice closeout
commands, then begin a follow-up design slice only when an explicit
contract-first change request for tool-contribution metadata is approved.
