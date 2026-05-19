# Session Handoff: CLI Command Agent Context Boundary Audit

## Current Slice

Run a process-only grouped audit of the CLI command `agentContext` boundary
after the command/session compatibility contract landed.

## Status

Ready. Process-only audit selected; no product files are writable in this slice.

## Context

The agent command compatibility contract slice named the legacy chat/session
surface as `AgentLoopCommandClient` and migrated the scoped chat/session command
consumers to a narrow accessor.

The broader CLI command layer still receives the full core `AgentLoopContext`
through `CommandContext.services.agentContext`. Commands use that object for
different concerns:

- config-only reads and writes,
- tool registry access,
- command/session chat compatibility,
- runtime `geminiClient` operations,
- extension, skill, MCP, policy, and IDE-related command behavior.

Before changing `CommandContext` typing or introducing more command helpers, the
remaining command consumers need a grouped classification. This advances the
Pi-aligned CLI orchestration boundary while keeping runtime, scheduler, auth,
policy, trust, sandbox, MCP, IDE, terminal, and command behavior stable.

## Goal

- Map all CLI command usages of `CommandContext.services.agentContext`.
- Classify command consumers by required capability:
  - config-only,
  - tool registry,
  - command/session client,
  - runtime `geminiClient`,
  - extension/skill/MCP/policy/IDE behavior,
  - tests/mocks that depend on the full shape.
- Decide whether a later product slice can introduce a narrow
  `CommandAgentContext`/helper boundary without changing command behavior.
- If not, record blockers and park this lane.

## Allowed Product Scope

Read-only product context only:

- `packages/cli/src/ui/commands/types.ts`
- `packages/cli/src/ui/commands/*.ts`
- `packages/cli/src/ui/commands/*.tsx`
- `packages/cli/src/ui/commands/*.test.ts`
- `packages/cli/src/ui/commands/*.test.tsx`
- `packages/cli/src/ui/hooks/useGeminiStream.ts`
- `packages/cli/src/nonInteractiveCli.ts`
- `packages/cli/src/acp/acpClient.ts`
- `packages/cli/src/ui/AppContainer.tsx`
- `packages/core/src/config/agent-loop-context.ts`

No product file is writable in this slice.

## Allowed Process Scope

- `docs/process/ACTIVE_SLICE_SCOPE.json`
- `docs/process/CURRENT_SLICE.md`
- `docs/process/GIT_PREFLIGHT.md`
- `docs/process/NEXT_SESSION_PROMPT.md`
- `docs/process/SESSION_HANDOFF_2026-05-19_CLI_COMMAND_AGENT_CONTEXT_BOUNDARY_AUDIT.md`

## Explicit Non-Scope

- Do not edit product code in this slice.
- Do not change command behavior, command tests, runtime behavior, scheduler
  behavior, tool execution, subagent behavior, prompt behavior, auth, policy,
  trust, sandbox, MCP, browser, IDE/VSCode, terminal behavior, package-public
  exports, or package-management files.
- Do not change `CommandContext`, `AgentLoopContext`, `AgentLoopGeminiClient`,
  `AgentLoopCommandClient`, or concrete runtime implementations in this audit.
- Do not broaden into CLI hooks, ACP, or app-container behavior beyond read-only
  classification.

## Required Implementation Notes

- Start with static search for `services.agentContext`, `AgentLoopContext`,
  `geminiClient`, `toolRegistry`, and `getCommandSessionClient` under the
  allowed product scope.
- Group command consumers by the minimum capability they require.
- Treat commands that touch MCP, extension loading, skills, policy, IDE, auth,
  or model selection as behavior-sensitive; do not propose a product follow-up
  that mixes those concerns with chat/session compatibility.
- Prefer a future product slice only if it can narrow command typing for one
  coherent group without changing mocks or runtime behavior broadly.
- If the safe next step is another contract/helper, define exact writable scope
  in a separate follow-up handoff; do not implement it here.

## Discard Criteria

Discard any follow-up candidate if it would:

- change command behavior or command test semantics;
- require editing scheduler, runtime client/chat/session implementations,
  subagent code, auth, policy, trust, sandbox, MCP, IDE, terminal, or package
  public exports;
- require changing many unrelated command families in one product slice;
- add dependencies through `packages/core/src/config/config.ts`,
  `packages/core/src/index.ts`, or broad runtime barrels;
- increase circular imports beyond baseline.

## Required Validation

- `npm run build --workspace @google/gemini-cli`
- `npm run build --workspace @google/gemini-cli-core`
- `npm run autoresearch:eval:circular`
- `npm run docs:rerank-circular -- --target ui/commands/types.ts --target config/agent-loop-context.ts --top 25`
- `npm run docs:current-slice -- --check --handoff docs/process/SESSION_HANDOFF_2026-05-19_CLI_COMMAND_AGENT_CONTEXT_BOUNDARY_AUDIT.md`
- `npm run docs:close-slice -- --json --dirty --handoff docs/process/SESSION_HANDOFF_2026-05-19_CLI_COMMAND_AGENT_CONTEXT_BOUNDARY_AUDIT.md`
- `npm run docs:pre-commit-slice -- --staged --handoff docs/process/SESSION_HANDOFF_2026-05-19_CLI_COMMAND_AGENT_CONTEXT_BOUNDARY_AUDIT.md`

If product files are edited despite the process-only plan, also run focused
tests and targeted eslint for every touched command/hook/runtime file and add
helper/source circular evidence.

Validation evidence must include `0 new cycles beyond baseline` or the exact
new-cycle metric if it differs, plus per-target `matchingCount: 0`,
`matchingCycles: []` evidence for the rerank targets.

## Process Closeout

- Fill in What Changed, Validation, Workflow Friction, Outcome, Open Issues, and
  Next Step.
- Run the docs current/check/close/pre-commit flow against this handoff.
- Commit process-only audit results as
  `docs(process): audit cli command agent context boundary`.
- If a safe follow-up product slice is identified, create and commit a separate
  handoff setup before implementation.

## What Changed

Completed the audit and mapped CLI command consumers by the minimum required
`services.agentContext` capability for a follow-on product extraction.

Classified production command usage:

- Config-only commands: `about`, `agents`, `hooks`, `init`, `memory`, `model`,
  `oncall`, `plan`, `policies`, `stats`, `setupGithub`, `upgrade`.
- Command/session-client commands: `chat`, `clear`, `compress`, `copy`,
  `restore`, `rewind`, `bug` (plus `getCommandSessionClient` in `types.ts`).
- Runtime geminiClient/state commands: `auth`, `directory`, `mcp` (runtime
  `geminiClient` operations).
- Tool-registry-only commands: `tools` and `mcp` (tool registry path).
- Behavior-sensitive boundaries that should not be mixed into a first narrow
  pass: `extensions`, `skills`, `ide`.
- `mcp` remains mixed-capability (config + toolRegistry + runtime client usage).

Mapped the corresponding tests that already directly rely on `agentContext` (or
`agentContext`-based mocks) to the same buckets: `about`, `agents`, `auth`,
`bug`, `chat`, `clear`, `compress`, `copy`, `directory`, `extensions`, `hooks`,
`ide`, `init`, `mcp`, `memory`, `model`, `oncall`, `plan`, `policies`,
`restore`, `rewind`, `skills`, `stats`, `tools`, `upgrade`.

## Validation

No product files were edited in this process-only slice.

- validated for current `CLI_COMMAND_AGENT_CONTEXT_BOUNDARY_AUDIT`:
  - docs process updates completed (handoff metadata and process files) and
    scoped to `docs/process`.
  - focused build/test: not run (process-only scope).
  - circular/ad-hoc validation: not run (no product edits).
  - helper/source circular evidence: not run (no production changes).

## Workflow Friction

Confirmed the two blockers for a broad extraction:

- `mcp` intermixes config, toolRegistry, and runtime `geminiClient` behavior.
- `extensions`, `skills`, `ide`, `policies`, and `hooks` are behavior-sensitive
  policy/extension/IDE surfaces and should not be merged with session-helper
  extraction.

## Outcome

Outcome: classified and scoped. Ready for a single explicit follow-up handoff
for session-helper commands only, keeping behavior-sensitive command groups
separate.

## Open Issues

- No additional process blockers after classification.
- Product follow-up is gated by preserving behavior-sensitive command surfaces
  (`mcp`, extension/skill/IDE/policy/ hooks family) out of the first
  narrow-scope helper pass.

## Next Step

Create and commit a follow-up handoff for the session-helper group:
`SESSION_HANDOFF_2026-05-19_CLI_COMMAND_SESSION_HELPER_BOUNDARY.md`, then run a
fresh `docs:start-slice` / `docs:current-slice` flow for that product slice.
