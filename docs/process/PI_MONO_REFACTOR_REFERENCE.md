# Pi Monorepo Refactor Reference

## Purpose

Use this document when choosing Gemini CLI refactor slices. The goal is to use
the Pi agent harness monorepo as an architectural reference while keeping Gemini
CLI behavior stable and moving in small validated slices.

This is a direction-setting document, not permission to perform a package split
in one step.

## External Reference

Reference project:

- Repository: <https://github.com/earendil-works/pi>
- Former/common name: `badlogic/pi-mono`
- Current package family: `@earendil-works/*`

Key Pi packages:

- `@earendil-works/pi-ai`: unified multi-provider LLM API.
- `@earendil-works/pi-agent-core`: agent runtime with tool calling, state
  management, and event streaming.
- `@earendil-works/pi-coding-agent`: interactive coding-agent CLI and SDK
  surface.
- `@earendil-works/pi-tui`: terminal UI library.
- `@earendil-works/pi-web-ui`: reusable web UI components.

Relevant Pi docs:

- Coding agent README:
  <https://github.com/earendil-works/pi/blob/main/packages/coding-agent/README.md>
- SDK docs:
  <https://github.com/earendil-works/pi/blob/main/packages/coding-agent/docs/sdk.md>
- Extensions docs:
  <https://github.com/earendil-works/pi/blob/main/packages/coding-agent/docs/extensions.md>
- Packages docs:
  <https://github.com/earendil-works/pi/blob/main/packages/coding-agent/docs/packages.md>

## Architectural Target

Pi demonstrates the target shape Gemini CLI is moving toward:

| Concern              | Pi reference           | Gemini CLI target direction                                                                                     |
| -------------------- | ---------------------- | --------------------------------------------------------------------------------------------------------------- |
| LLM/provider API     | `pi-ai`                | isolate provider/model/auth/service boundaries from CLI and tool runtime                                        |
| Agent runtime        | `pi-agent-core`        | isolate scheduler/agent/tool loop contracts from UI and CLI wiring                                              |
| Coding CLI           | `pi-coding-agent`      | keep CLI as orchestration and presentation over core APIs                                                       |
| Terminal UI          | `pi-tui`               | separate terminal/editor/UI behavior from core runtime contracts                                                |
| Extensions/packages  | Pi packages/extensions | define explicit tool/extension registration boundaries without breaking MCP, policy, trust, or sandbox behavior |
| SDK/programmatic use | Pi coding-agent SDK    | keep public core APIs stable and intentional instead of accidental barrels                                      |

## Current Gemini CLI Position

Gemini CLI is still in prerequisite graph-pressure reduction, not package
splitting.

The immediate problem is not missing package directories. The problem is that
runtime modules still participate in circular paths through broad barrels and
mixed-responsibility files.

Known high-pressure areas:

- `packages/core/src/tools/tools.ts`
- `packages/core/src/tools/memoryTool.ts`
- `packages/core/src/tools/modifiable-tool.ts`
- `packages/core/src/config/config.ts`
- `packages/core/src/index.ts`
- scheduler/agent/tool runtime paths that cross UI/editor/config concerns

Recent completed work is aligned with this target:

- localized adapter/config cast aliases to make config seams clearer
- split editor selection from the broad editor compatibility barrel
- migrated internal editor consumers to `editor-common` and `editor-selection`
- selected the modifiable-tool temp-file helper extraction as the next small
  graph-pressure reduction slice

## Phase Model

### Phase 0: Process Discipline

Status: active and mostly established.

Keep using:

- narrow handoffs
- explicit writable scopes
- focused validation
- circular-import evidence
- external-agent acceptance review
- clean-tree continuation points

### Phase 1: Local Contract and Type Cleanup

Status: mostly complete, but continue opportunistically when it reduces graph
pressure.

Examples:

- protocol and tool contract cleanup
- local adapter aliases for broad config casts
- type-only import narrowing

Do not over-optimize this phase if it does not unblock runtime separation.

### Phase 2: Graph-Pressure Reduction Inside `packages/core`

Status: current phase.

Goal:

- reduce mixed ownership in files that block runtime extraction
- move internal consumers away from compatibility barrels
- split helper modules only when the split reduces responsibility without adding
  cycles

Current lane:

- editor/modifiable-tool cleanup
- memory/tool-runtime coupling audit
- `tools.ts` runtime-hub mapping

### Phase 3: Runtime Boundary Extraction

Status: not ready for direct movement.

Only attempt after graph mapping shows a safe seam.

Candidates to audit before movement:

- `BaseToolInvocation`
- `DeclarativeTool`
- `BaseDeclarativeTool`
- `isTool`
- `ExecuteOptions`

Discard immediately if a slice introduces new circular imports or requires
widening through `config.ts` or `index.ts`.

### Phase 4: Pi-Style Package Boundary Preparation

Status: future.

Potential package-aligned boundaries:

- provider/model/auth service boundary, Pi-like `pi-ai`
- agent runtime boundary, Pi-like `pi-agent-core`
- CLI orchestration boundary, Pi-like `pi-coding-agent`
- UI/editor boundary, Pi-like `pi-tui`
- explicit extension/tool registration boundary

Do not create these packages until internal seams are stable and validation
remains green.

### Phase 5: Package Split

Status: future target.

Only start after:

- circular baseline is controlled
- public APIs are explicit
- runtime contracts are not anchored in broad barrels
- protected behavior remains covered by focused validation

## Slice Selection Rules

Prefer a slice when it does at least one of these:

- removes an internal consumer from a broad compatibility barrel
- moves a private helper out of a mixed-responsibility runtime file
- replaces a broad runtime import with a narrower contract import
- reduces `tools.ts`, `config.ts`, or `index.ts` graph pressure
- creates a stable contract module without importing runtime implementation
- improves future extractability of tool runtime, agent runtime, provider/model
  logic, or UI/editor behavior

Reject or defer a slice when it:

- is only cosmetic cleanup
- changes behavior without a narrow regression target
- expands into auth, policy, sandbox, trust, MCP, browser, or protected surfaces
- adds a new dependency path through `config.ts` or `index.ts`
- increases circular imports beyond baseline
- moves runtime-owned exports from `tools.ts` without first mapping graph
  pressure

## Current Recommended Route

1. Finish `SESSION_HANDOFF_2026-05-15_MODIFIABLE_TOOL_TEMP_FILES.md`.
2. Re-check circular and rerank evidence for `modifiable-tool`, `memoryTool`,
   and `tools.ts` pressure.
3. Pick the next slice based on graph evidence, not convenience.
4. Prefer memory/modifiable-tool coupling reduction before another direct
   `tools.ts` runtime-export extraction attempt.
5. Revisit `BaseDeclarativeTool`, `DeclarativeTool`, `BaseToolInvocation`,
   `isTool`, and `ExecuteOptions` only after the graph path that previously
   caused cycles is weakened.

## Process Usage

When deciding the next handoff, consult this document together with:

- `docs/refactor/lean-gemini-checklist.md`
- `docs/refactor/runtime-hub-map.md`
- `docs/process/NEXT_SESSION_PROMPT.md`
- the most recent completed handoff

A good next handoff should state explicitly which Pi-aligned boundary it
advances:

- provider/model/auth boundary
- agent runtime boundary
- tool contract/runtime boundary
- CLI/UI/editor boundary
- extension/tool registration boundary

If no boundary is advanced, the slice is probably not worth doing unless it
fixes a concrete regression.
