# Session Handoff: Agent Runtime Scheduler Boundary Audit

## Current Slice

Run a process-only grouped audit of the core agent-runtime and scheduler
boundary across agent session ownership, scheduler/tool execution, turn/client
state, subagent orchestration, and CLI command/session compatibility consumers.

## Status

Ready. Grouped process-only audit selected; no product files are writable in
this slice.

## Context

The provider/model, prompt context, tool contribution, IDE/diff, terminal
rendering, and direct core graph-pressure lanes are classified and parked until
explicit contract-first redesign scopes are accepted.

The remaining Pi-aligned boundary that has not been prepared as a grouped lane
is agent runtime: Pi separates agent runtime, tool scheduling, state/event
streaming, and CLI orchestration. Gemini CLI currently keeps those concerns
spread across `AgentLoopContext`, agent sessions, `GeminiClient`/`GeminiChat`,
turn execution, scheduler/tool execution, subagent orchestration, and CLI
commands that still rely on legacy session/chat compatibility.

This slice is deliberately process-only. The goal is to classify the runtime
boundary and decide whether one future contract-first product slice is safe, not
to move scheduler, command, or agent behavior now.

## Goal

- Map current ownership for agent session state, turn execution, client/chat
  lifecycle, scheduler/tool execution, subagent orchestration, and CLI
  command/session compatibility.
- Classify which surfaces are runtime contracts versus compatibility consumers:
  `AgentLoopContext`, `AgentLoopGeminiClient`, `AgentSession`,
  `LegacyAgentSession`, `GeminiClient`, `GeminiChat`, `Turn`, `Scheduler`, and
  `ToolExecutor`.
- Decide whether a later behavior-preserving follow-up can introduce a narrow
  agent-runtime/session contract without changing command, scheduler, tool,
  prompt, MCP, auth, policy, trust, sandbox, or CLI behavior.
- Otherwise close process-only with a parked/blocker rationale.

## Allowed Product Scope

Read-only product context only:

- `packages/core/src/config/agent-loop-context.ts`
- `packages/core/src/agent/agent-session.ts`
- `packages/core/src/agent/agent-session.test.ts`
- `packages/core/src/agent/legacy-agent-session.ts`
- `packages/core/src/agent/legacy-agent-session.test.ts`
- `packages/core/src/agent/event-translator.ts`
- `packages/core/src/agent/types.ts`
- `packages/core/src/core/client.ts`
- `packages/core/src/core/client.test.ts`
- `packages/core/src/core/geminiChat.ts`
- `packages/core/src/core/geminiChat.test.ts`
- `packages/core/src/core/turn.ts`
- `packages/core/src/core/turn.test.ts`
- `packages/core/src/core/coreToolHookTriggers.ts`
- `packages/core/src/scheduler/scheduler.ts`
- `packages/core/src/scheduler/scheduler.test.ts`
- `packages/core/src/scheduler/tool-executor.ts`
- `packages/core/src/scheduler/tool-executor.test.ts`
- `packages/core/src/scheduler/tool-modifier.ts`
- `packages/core/src/scheduler/confirmation.ts`
- `packages/core/src/scheduler/state-manager.ts`
- `packages/core/src/scheduler/types.ts`
- `packages/core/src/agents/agent-scheduler.ts`
- `packages/core/src/agents/agent-scheduler.test.ts`
- `packages/core/src/agents/local-executor.ts`
- `packages/core/src/agents/local-invocation.ts`
- `packages/core/src/agents/remote-invocation.ts`
- `packages/core/src/agents/subagent-tool.ts`
- `packages/core/src/agents/subagent-tool-wrapper.ts`
- `packages/cli/src/ui/commands/bugCommand.ts`
- `packages/cli/src/ui/commands/bugCommand.test.ts`
- `packages/cli/src/ui/commands/chatCommand.ts`
- `packages/cli/src/ui/commands/chatCommand.test.ts`
- `packages/cli/src/ui/commands/clearCommand.ts`
- `packages/cli/src/ui/commands/clearCommand.test.ts`
- `packages/cli/src/ui/commands/compressCommand.ts`
- `packages/cli/src/ui/commands/compressCommand.test.ts`
- `packages/cli/src/ui/commands/copyCommand.ts`
- `packages/cli/src/ui/commands/copyCommand.test.ts`
- `packages/cli/src/ui/commands/restoreCommand.ts`
- `packages/cli/src/ui/commands/restoreCommand.test.ts`
- `packages/cli/src/ui/commands/rewindCommand.tsx`
- `packages/cli/src/ui/commands/rewindCommand.test.tsx`

No product file is writable in this slice.

## Allowed Process Scope

- `docs/process/ACTIVE_SLICE_SCOPE.json`
- `docs/process/CURRENT_SLICE.md`
- `docs/process/GIT_PREFLIGHT.md`
- `docs/process/NEXT_SESSION_PROMPT.md`
- `docs/process/SESSION_HANDOFF_2026-05-19_AGENT_RUNTIME_SCHEDULER_BOUNDARY_AUDIT.md`

## Explicit Non-Scope

- Do not edit product code in this slice.
- Do not change scheduler behavior, tool execution, tool confirmation,
  command/session behavior, subagent behavior, prompt behavior, auth, policy,
  trust, sandbox, MCP, browser agents, IDE/VSCode, terminal rendering, package
  public exports, or package-management files.
- Do not move `AgentLoopContext`, `AgentLoopGeminiClient`, scheduler classes,
  agent sessions, client/chat classes, subagent tools, or CLI commands in this
  slice.
- Do not retry direct `tools.ts` runtime-export extractions or previously
  blocked modifiable/memory/helper seams.

## Required Implementation Notes

- Start by reading the scoped runtime owners and direct tests.
- Treat CLI commands as compatibility consumers; do not propose command behavior
  rewrites as an agent-runtime cleanup.
- Treat `AgentLoopGeminiClient` expansion from the CLI build repair as evidence
  of contract drift to classify, not as permission to shrink it in this slice.
- Separate observed responsibilities into:
  - agent session/protocol ownership,
  - client/chat/turn lifecycle ownership,
  - scheduler/tool execution ownership,
  - subagent orchestration ownership,
  - CLI command/session compatibility consumers.
- Prefer one future grouped product slice only if it can introduce or clarify a
  contract without routing new dependencies through `config.ts`, `index.ts`, or
  broad tool barrels.
- If no safe follow-up exists, record the blockers and stop this lane.

## Discard Criteria

Discard any follow-up product candidate if it would:

- change command/session behavior, scheduler ordering, tool execution,
  confirmation behavior, subagent execution, prompt output, auth, policy, trust,
  sandbox, MCP, browser, IDE/VSCode, terminal, or package-public behavior;
- add dependencies through `packages/core/src/config/config.ts`,
  `packages/core/src/index.ts`, or broad tool/runtime barrels;
- require moving runtime classes before a stable contract boundary is agreed;
- repeat a previously blocked helper/runtime split without changed graph
  conditions;
- increase circular imports beyond baseline.

## Required Validation

Run after recording the grouped audit decision:

```bash
npm --workspace @google/gemini-cli-core exec -- vitest run src/agent/agent-session.test.ts src/agent/legacy-agent-session.test.ts src/core/client.test.ts src/core/geminiChat.test.ts src/core/turn.test.ts src/scheduler/scheduler.test.ts src/scheduler/tool-executor.test.ts src/agents/agent-scheduler.test.ts --coverage.enabled=false
npm --workspace @google/gemini-cli exec -- vitest run src/ui/commands/bugCommand.test.ts src/ui/commands/chatCommand.test.ts src/ui/commands/clearCommand.test.ts src/ui/commands/compressCommand.test.ts src/ui/commands/copyCommand.test.ts src/ui/commands/restoreCommand.test.ts src/ui/commands/rewindCommand.test.tsx --coverage.enabled=false
npm run build --workspace @google/gemini-cli-core
npm run build --workspace @google/gemini-cli
npm run autoresearch:eval:circular
npm run docs:rerank-circular -- --target config/agent-loop-context.ts --target agent/agent-session.ts --target agent/legacy-agent-session.ts --target core/client.ts --target core/geminiChat.ts --target core/turn.ts --target scheduler/scheduler.ts --target scheduler/tool-executor.ts --target agents/agent-scheduler.ts --top 25
npm run docs:current-slice -- --check --handoff docs/process/SESSION_HANDOFF_2026-05-19_AGENT_RUNTIME_SCHEDULER_BOUNDARY_AUDIT.md
npm run docs:close-slice -- --json --dirty --handoff docs/process/SESSION_HANDOFF_2026-05-19_AGENT_RUNTIME_SCHEDULER_BOUNDARY_AUDIT.md
npm run docs:pre-commit-slice -- --staged --handoff docs/process/SESSION_HANDOFF_2026-05-19_AGENT_RUNTIME_SCHEDULER_BOUNDARY_AUDIT.md
```

Validation evidence must include `0 new cycles beyond baseline` or the exact
new-cycle metric if it differs, plus per-target `matchingCount: 0`,
`matchingCycles: []` evidence for the rerank targets.

If product files are edited despite the default process-only plan, also run
targeted eslint for every touched product/test file and add helper/source
circular evidence.

## Process Closeout

- Fill in What Changed, Validation, Workflow Friction, Outcome, Open Issues, and
  Next Step.
- Run the docs current/check/close/pre-commit flow against this handoff.
- Commit process-only audit results as
  `docs(process): audit agent runtime scheduler boundary`.
- If a safe follow-up product slice is identified, create and commit a separate
  handoff setup before implementation.

## What Changed

Not started.

## Validation

Not run.

## Workflow Friction

None yet.

## Outcome

Pending.

## Open Issues

- It is not yet known whether agent-runtime/session contracts can be narrowed
  without changing scheduler/tool execution or CLI command compatibility.
- Recent CLI build repair expanded `AgentLoopGeminiClient` to preserve legacy
  command behavior; this audit must decide whether that compatibility belongs in
  the same runtime contract or needs a later grouped split.

## Next Step

Run the process-only agent-runtime/scheduler boundary audit from this handoff,
classify ownership and compatibility surfaces, and either create one explicit
contract-first follow-up handoff or park the lane with recorded blocker
evidence.
