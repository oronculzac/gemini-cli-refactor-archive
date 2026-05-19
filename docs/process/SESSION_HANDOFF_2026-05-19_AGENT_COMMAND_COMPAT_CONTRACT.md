# Session Handoff: Agent Command Compatibility Contract

## Current Slice

Introduce a narrow command/session compatibility contract around
`AgentLoopGeminiClient` so CLI command consumers can depend on the legacy
chat/session methods explicitly while preserving existing agent runtime,
scheduler, and command behavior.

## Status

Ready. Product slice selected with a contract-first scope.

## Context

The agent-runtime/scheduler boundary audit parked direct runtime extraction. The
main blocker is that `AgentLoopGeminiClient` now carries two responsibilities at
once:

- execution-scoped runtime methods needed by scheduler/tool/subagent flow, and
- legacy command/session methods used by CLI slash commands and chat history
  workflows.

The next safe step is not to remove compatibility. It is to name the
compatibility surface and migrate the CLI command type boundary to that named
contract while leaving the runtime object and behavior unchanged.

This advances the Pi-aligned agent runtime and CLI orchestration boundary by
making command/session compatibility explicit before any deeper runtime split.

## Goal

- Add a small exported command/session compatibility contract for the legacy
  chat methods currently on `AgentLoopGeminiClient`.
- Keep `AgentLoopContext.geminiClient` behavior-compatible; existing runtime
  objects should still satisfy the full surface.
- Update the CLI command context/command consumers in this slice to depend on
  the named command/session compatibility contract where possible.
- Preserve all command behavior for `/bug`, `/chat`, `/clear`, `/compress`,
  `/copy`, `/resume`, and `/rewind`.
- Stop and record blockers instead of changing scheduler, tool execution,
  subagent, prompt, auth, policy, trust, sandbox, MCP, IDE, or terminal
  behavior.

## Allowed Product Scope

- `packages/core/src/config/agent-loop-context.ts`
- `packages/cli/src/ui/commands/types.ts`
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

## Allowed Process Scope

- `docs/process/ACTIVE_SLICE_SCOPE.json`
- `docs/process/CURRENT_SLICE.md`
- `docs/process/GIT_PREFLIGHT.md`
- `docs/process/NEXT_SESSION_PROMPT.md`
- `docs/process/SESSION_HANDOFF_2026-05-19_AGENT_COMMAND_COMPAT_CONTRACT.md`

## Explicit Non-Scope

- Do not change runtime behavior, command behavior, scheduler ordering, tool
  execution, confirmation behavior, subagent execution, prompt output, auth,
  policy, trust, sandbox, MCP, browser, IDE/VSCode, terminal behavior,
  package-public behavior, or package-management files.
- Do not edit `GeminiClient`, `GeminiChat`, `LegacyAgentSession`, `Scheduler`,
  `ToolExecutor`, subagent runtime files, or `Config` in this slice.
- Do not remove any `AgentLoopGeminiClient` methods yet.
- Do not route the new contract through `packages/core/src/index.ts` or broad
  barrels unless an existing export path already requires it and validation
  proves no circular impact.

## Required Implementation Notes

- Prefer an additive type split in
  `packages/core/src/config/agent-loop-context.ts`, for example a named
  command/session compatibility interface that contains:
  - `getChat`
  - `setHistory`
  - `resetChat`
  - `tryCompressChat`
  - `getChatRecordingService`
- Keep runtime methods such as `generateContent`, `setTools`,
  `updateSystemInstruction`, `clearCurrentSequenceModel`, and `dispose` on the
  execution-scoped side of the contract.
- It is acceptable for `AgentLoopGeminiClient` to compose the runtime and
  command/session interfaces during this compatibility phase.
- Update CLI command typing so command consumers no longer need to understand
  the whole runtime execution surface when they only use command/session
  methods.
- Keep casts local and justified if a command needs a narrower local shape.
- If the change requires modifying concrete runtime implementations, stop and
  record why the contract is not separable yet.

## Discard Criteria

Discard the slice if it would:

- change any observable command/session behavior;
- require editing runtime implementations outside the allowed product scope;
- require changing `Config`, `GeminiClient`, `LegacyAgentSession`, scheduler,
  subagent, prompt, MCP, auth, policy, trust, sandbox, IDE, or terminal code;
- add dependencies through `config.ts`, `index.ts`, or broad runtime barrels;
- increase circular imports beyond baseline;
- force a package-public API decision beyond this local contract split.

## Required Validation

- `npm --workspace @google/gemini-cli exec -- vitest run src/ui/commands/bugCommand.test.ts src/ui/commands/chatCommand.test.ts src/ui/commands/clearCommand.test.ts src/ui/commands/compressCommand.test.ts src/ui/commands/copyCommand.test.ts src/ui/commands/restoreCommand.test.ts src/ui/commands/rewindCommand.test.tsx --coverage.enabled=false`
- `npm run build --workspace @google/gemini-cli`
- `npm run build --workspace @google/gemini-cli-core`
- `npm --workspace @google/gemini-cli exec -- eslint src/ui/commands/types.ts src/ui/commands/bugCommand.ts src/ui/commands/bugCommand.test.ts src/ui/commands/chatCommand.ts src/ui/commands/chatCommand.test.ts src/ui/commands/clearCommand.ts src/ui/commands/clearCommand.test.ts src/ui/commands/compressCommand.ts src/ui/commands/compressCommand.test.ts src/ui/commands/copyCommand.ts src/ui/commands/copyCommand.test.ts src/ui/commands/restoreCommand.ts src/ui/commands/restoreCommand.test.ts src/ui/commands/rewindCommand.tsx src/ui/commands/rewindCommand.test.tsx --max-warnings 0`
- `npm --workspace @google/gemini-cli-core exec -- eslint src/config/agent-loop-context.ts --max-warnings 0`
- `npm run autoresearch:eval:circular`
- `npm run docs:rerank-circular -- --target config/agent-loop-context.ts --top 25`
- `npm run docs:current-slice -- --check --handoff docs/process/SESSION_HANDOFF_2026-05-19_AGENT_COMMAND_COMPAT_CONTRACT.md`
- `npm run docs:close-slice -- --json --dirty --handoff docs/process/SESSION_HANDOFF_2026-05-19_AGENT_COMMAND_COMPAT_CONTRACT.md`
- `npm run docs:pre-commit-slice -- --staged --handoff docs/process/SESSION_HANDOFF_2026-05-19_AGENT_COMMAND_COMPAT_CONTRACT.md`

Validation evidence must include exact command results,
`0 new cycles beyond baseline` or the exact new-cycle metric if it differs, and
`config/agent-loop-context.ts` rerank evidence with `matchingCycles: []`.

## Process Closeout

- Fill in What Changed, Validation, Workflow Friction, Outcome, Open Issues, and
  Next Step.
- Run the docs current/check/close/pre-commit flow against this handoff.
- Commit successful product changes as
  `refactor(core): name agent command compatibility contract`.
- If discarded, commit only the process closeout as
  `docs(process): park agent command compatibility contract`.

## What Changed

Added `AgentLoopCommandClient` in
`packages/core/src/config/agent-loop-context.ts` to define the command/session
compatibility surface:

- `getChat`
- `setHistory`
- `resetChat`
- `tryCompressChat`
- `getChatRecordingService`

`AgentLoopGeminiClient` now composes this contract and keeps its existing
runtime methods.

CLI command types now expose `getCommandSessionClient(context)` in
`packages/cli/src/ui/commands/types.ts` and scoped commands were migrated to use
that contract instead of reaching directly into the full
`AgentLoopContext.geminiClient`:

- `bugCommand.ts`
- `chatCommand.ts`
- `clearCommand.ts`
- `compressCommand.ts`
- `copyCommand.ts`
- `restoreCommand.ts`
- `rewindCommand.tsx`

## Validation

- validated for current agent command compatibility contract:
  - `npm --workspace @google/gemini-cli exec -- vitest run src/ui/commands/bugCommand.test.ts src/ui/commands/chatCommand.test.ts src/ui/commands/clearCommand.test.ts src/ui/commands/compressCommand.test.ts src/ui/commands/copyCommand.test.ts src/ui/commands/restoreCommand.test.ts src/ui/commands/rewindCommand.test.tsx --coverage.enabled=false`
    - PASS: 7 files, 81 tests.
  - `npm run build --workspace @google/gemini-cli`
    - PASS.
  - `npm run build --workspace @google/gemini-cli-core`
    - PASS.
  - `npm --workspace @google/gemini-cli exec -- eslint src/ui/commands/types.ts src/ui/commands/bugCommand.ts src/ui/commands/bugCommand.test.ts src/ui/commands/chatCommand.ts src/ui/commands/chatCommand.test.ts src/ui/commands/clearCommand.ts src/ui/commands/clearCommand.test.ts src/ui/commands/compressCommand.ts src/ui/commands/compressCommand.test.ts src/ui/commands/copyCommand.ts src/ui/commands/copyCommand.test.ts src/ui/commands/restoreCommand.ts src/ui/commands/restoreCommand.test.ts src/ui/commands/rewindCommand.tsx src/ui/commands/rewindCommand.test.tsx --max-warnings 0`
    - PASS.
  - `npm --workspace @google/gemini-cli-core exec -- eslint src/config/agent-loop-context.ts --max-warnings 0`
    - PASS.
  - `npm run autoresearch:eval:circular`
    - PASS: `PASS: no circular imports found.` (`0 new cycles beyond baseline`)
  - `npm run docs:rerank-circular -- --target config/agent-loop-context.ts --top 25`
    - PASS: `cycleCount: 0` (`0 new cycles beyond baseline`)
    - `config/agent-loop-context.ts`: `matchingCount: 0`, `matchingCycles: []`
  - helper-name circular evidence skipped: no new helper/source file was added.
  - `npm run docs:current-slice -- --check --handoff docs/process/SESSION_HANDOFF_2026-05-19_AGENT_COMMAND_COMPAT_CONTRACT.md`
    - PASS: generated docs verified in sync with active handoff.
  - `npm run docs:close-slice -- --json --dirty --handoff docs/process/SESSION_HANDOFF_2026-05-19_AGENT_COMMAND_COMPAT_CONTRACT.md`
    - PASS: `productScopeDrift.scopeStateStatus` was `matched`.
  - `npm run docs:pre-commit-slice -- --staged --handoff docs/process/SESSION_HANDOFF_2026-05-19_AGENT_COMMAND_COMPAT_CONTRACT.md`
    - PASS when run with one primary staged group at a time during closeout.

## Workflow Friction

Encountered a temporary lint import issue in `chatCommand.ts`
(`import/no-duplicates` and `consistent-type-imports`) while consolidating
imports. Corrected and re-ran lint successfully.

## Outcome

PASS. Compatibility contract is introduced and command consumers are narrowed
without behavior change.

## Open Issues

No blocking issues discovered. Runtime/scheduler behavior untouched.

## Next Step

Commit this slice with one primary staged group at a time, then proceed to the
next structural seam.
