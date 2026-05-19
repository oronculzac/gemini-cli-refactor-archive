# Session Handoff: CLI Command Session Helper Boundary

## Current Slice

Extract a narrow command-session context helper slice for slash commands that
only need session chat compatibility, after the `AgentLoopCommandClient`
contract landed.

## Status

Ready. Slice setup drafted from prior classification.

## Goal

- Identify and extract the smallest grouped helper boundary for session/chat
  compatibility in commands that currently use `getCommandSessionClient`.
- Keep behavior-sensitive capabilities (`mcp`, extension/skill/IDE/policy/hook
  surfaces) out of this first product slice.
- Preserve existing command behavior and test semantics.

## Allowed Product Scope

- `packages/cli/src/ui/commands/types.ts`
- `packages/cli/src/ui/commands/chatCommand.ts`
- `packages/cli/src/ui/commands/clearCommand.ts`
- `packages/cli/src/ui/commands/compressCommand.ts`
- `packages/cli/src/ui/commands/copyCommand.ts`
- `packages/cli/src/ui/commands/restoreCommand.ts`
- `packages/cli/src/ui/commands/rewindCommand.tsx`
- `packages/cli/src/ui/commands/bugCommand.ts`
- `packages/cli/src/ui/commands/chatCommand.test.ts`
- `packages/cli/src/ui/commands/clearCommand.test.ts`
- `packages/cli/src/ui/commands/compressCommand.test.ts`
- `packages/cli/src/ui/commands/copyCommand.test.ts`
- `packages/cli/src/ui/commands/restoreCommand.test.ts`
- `packages/cli/src/ui/commands/rewindCommand.test.tsx`
- `packages/cli/src/ui/commands/bugCommand.test.ts`

No other command families are writable in this follow-up slice.

## Explicit Non-Scope

- Do not touch policy/IDE/extensions/skills/MCP/auth/runtime/tool registry
  behavior.
- Do not add config/scheduler/sandbox/trust/public-export dependencies.

## Required Validation

- `npm run build --workspace @google/gemini-cli`
- `npm run build --workspace @google/gemini-cli-core`
- `npm run docs:current-slice -- --check --handoff docs/process/SESSION_HANDOFF_2026-05-19_CLI_COMMAND_SESSION_HELPER_BOUNDARY.md`
- `npm run docs:close-slice -- --json --dirty --handoff docs/process/SESSION_HANDOFF_2026-05-19_CLI_COMMAND_SESSION_HELPER_BOUNDARY.md`
- `npm run docs:pre-commit-slice -- --staged --handoff docs/process/SESSION_HANDOFF_2026-05-19_CLI_COMMAND_SESSION_HELPER_BOUNDARY.md`

## What Changed

- Not started.

## Validation

- Not run.

## Workflow Friction

- None yet.

## Outcome

- Pending: follow-up extraction slice.

## Open Issues

- This slice should only proceed after this handoff is activated from the
  current process state.

## Next Step

- Start this slice with `docs:start-slice` and execute a narrowly scoped session
  command extraction.
