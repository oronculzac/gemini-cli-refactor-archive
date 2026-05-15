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

## Optimization and Slim-Core Ideas From Pi

Pi is also useful as an optimization reference, not only a package-boundary
reference. These ideas are future work. They must not interrupt the current
graph-pressure reduction lane unless a slice explicitly owns the affected
surface.

### Terminal rendering and flicker

Pi's `@earendil-works/pi-tui` is a standalone terminal UI package built around
differential rendering and synchronized output. Its documented strategy is:

- first render writes all lines without clearing scrollback
- width changes or changes above the viewport trigger a full clear/re-render
- normal updates move to the first changed line, clear from there, and write
  only changed output
- updates are wrapped in synchronized output (`CSI 2026`) for atomic,
  flicker-free rendering

Gemini CLI currently uses Ink from `packages/cli/src/interactiveCli.tsx` with
alternate-buffer handling, incremental rendering, and slow-render telemetry.
Flicker-sensitive logic is CLI-local in:

- `packages/cli/src/interactiveCli.tsx`
- `packages/cli/src/ui/App.tsx`
- `packages/cli/src/ui/layouts/DefaultAppLayout.tsx`
- `packages/cli/src/ui/hooks/useFlickerDetector.ts`
- low-level terminal control in `packages/core/src/utils/terminal.ts`

Future direction:

- keep first rendering optimization slices under `packages/cli/src/ui` and the
  terminal utility seam
- introduce a narrow `TerminalRenderController` or equivalent before replacing
  render behavior
- do not mix terminal rendering work with prompt, MCP, tool registry, or
  scheduler extraction
- preserve screen-reader and alternate-buffer behavior as hard compatibility
  constraints

### Lighter and more composable system prompts

Pi builds its system prompt from selected tools, one-line tool snippets,
deduplicated guidelines, optional prompt additions, context files, skills, date,
and working directory. Extensions can append prompt guidance through lifecycle
events such as `before_agent_start`.

Gemini CLI's current prompt construction is more coupled. The main seam is:

- `packages/core/src/core/prompts.ts`
- `packages/core/src/prompts/promptProvider.ts`
- `packages/core/src/prompts/snippets.ts`
- `packages/core/src/prompts/snippets.legacy.ts`

`PromptProvider` currently pulls from model capabilities, skills, agents, active
tool names, plan-mode state, sandbox mode, git state, memory filenames, approved
plans, topic state, feature flags, and MCP tool class identity.

Future direction:

- introduce a `PromptContextSnapshot` data contract before moving prompt
  rendering
- replace class identity checks such as MCP `instanceof` decisions with metadata
  on tool/capability descriptors
- make tool prompt snippets and prompt guidelines data-driven, like Pi
- keep custom prompt overrides and `GEMINI_SYSTEM_MD` behavior stable
- reduce prompt size by including only active tool snippets and active
  capability guidance, not all possible runtime detail

### Packages, extensions, and optional integrations

Pi treats extensions and packages as first-class. Extensions can register tools,
commands, UI components, event handlers, prompt changes, custom rendering, and
state. Packages can bundle extensions, skills, prompts, and themes, and Pi can
install them from npm, git, or local paths.

Gemini CLI already has partial extension infrastructure:

- CLI extension lifecycle and install/update/configuration:
  `packages/cli/src/config/extension-manager.ts`
- core extension lifecycle abstraction:
  `packages/core/src/utils/extensionLoader.ts`
- extension consent and MCP server disclosure:
  `packages/cli/src/config/extensions/consent.ts`
- tool registration and filtering: `packages/core/src/tools/tool-registry.ts`
- config-owned built-in composition root: `packages/core/src/config/config.ts`

Future direction:

- define a `ToolContributor` or capability-provider interface before moving
  built-in tools out of core
- make built-ins, command-discovered tools, MCP tools, subagent tools, and
  future package tools contribute through the same metadata shape
- keep extension manifest/types/lifecycle in a shared/core boundary
- keep install UI, consent, trust prompts, marketplace/git transport, and theme
  handling in CLI or extension-management packages
- do not remove built-ins until the extension/package contribution model can
  preserve behavior and validation evidence

### MCP as an optional package later, not a deletion target now

The long-term slim-core direction is to move optional integrations such as MCP
behind package or extension boundaries. That does not mean deleting MCP now.

Current MCP coupling is broad:

- `packages/core/src/tools/mcp-client-manager.ts` owns server lifecycle,
  discovery, diagnostics, registry refresh, and extension MCP server start/stop
- `packages/core/src/tools/mcp-tool.ts` wraps MCP callable tools as Gemini
  declarative tools and handles confirmation, trust, policy update options, and
  error normalization
- `packages/core/src/tools/mcp-utils.ts` owns MCP name formatting/parsing
- `packages/core/src/config/config.ts` owns `McpClientManager` as part of global
  initialization

Future direction:

- extract an `McpCapabilityProvider` facade first
- have MCP emit discovered tool/prompt/resource capabilities into registries
  through data interfaces
- preserve OAuth, trust, policy, diagnostics, and extension lifecycle behavior
- do not move `mcp-tool.ts` directly as an early slice; that risks recreating
  `tools.ts` and registry cycles

### VSCode and IDE integration as optional package later

Pi's ecosystem has third-party VSCode integrations outside the main agent
runtime. Gemini CLI already has a VSCode companion package, but core still owns
a generic IDE client and diff protocol.

Current seams:

- generic core IDE client: `packages/core/src/ide/ide-client.ts`
- connection utilities: `packages/core/src/ide/ide-connection-utils.ts`
- IDE detection: `packages/core/src/ide/detect-ide.ts`
- VSCode companion extension: `packages/vscode-ide-companion/src/extension.ts`
- VSCode companion server: `packages/vscode-ide-companion/src/ide-server.ts`

Future direction:

- split IDE protocol/client contracts from VSCode implementation details
- make core depend on an `IdeDiffClient` or IDE capability interface
- preserve workspace trust, diff accept/cancel, and connection validation
- do not combine IDE extraction with terminal rendering or edit-tool behavior
  changes

### Cull excess tools only after contribution contracts exist

The desired end state is a slimmer main CLI with optional tools and integrations
installable as packages/extensions. Candidate optional surfaces may eventually
include MCP, VSCode/IDE integration, browser integrations, and less common
built-in tools.

This is a late-phase optimization. Before culling anything:

- define stable contribution contracts
- migrate internal built-ins to the contribution path
- prove package/extension tools can preserve prompt snippets, policy, trust,
  confirmation, telemetry, and validation behavior
- keep compatibility shims where users already depend on built-ins
- require focused regression tests and circular-import evidence for each moved
  surface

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
