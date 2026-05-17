# Session Handoff: CLI Agent Loop Command API Build Repair

## Current Slice

Repair the grouped CLI command/client API drift that currently makes
`npm run build --workspace @google/gemini-cli` fail, without changing command
behavior or starting terminal rendering product extraction.

## Status

Complete.

## Context

The terminal rendering boundary audit completed as process-only and found no
safe terminal product extraction while the CLI package build is red. The failing
build is concentrated around CLI slash-command code and tests still expecting
legacy `GeminiClient` methods from the current command client shape: `getChat`,
`resetChat`, `tryCompressChat`, `setHistory`, and `getChatRecordingService`,
plus a few implicit-any diagnostics in command files.

This slice exists to restore a green CLI validation baseline before any terminal
rendering contract work is attempted.

## Goal

Make `npm run build --workspace @google/gemini-cli` pass by applying the
smallest behavior-preserving compatibility repair for the command/client API
mismatch.

Prefer a narrow compatibility owner if one exists. Do not scatter casts or
rewrite command behavior unless the existing owner cannot safely expose the
needed compatibility surface.

## Allowed Product Scope

- `packages/core/src/config/agent-loop-context.ts`
- `packages/core/src/agent/legacy-agent-session.ts`
- `packages/core/src/agent/legacy-agent-session.test.ts`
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
- `docs/process/SESSION_HANDOFF_2026-05-17_CLI_AGENT_LOOP_COMMAND_API_BUILD_REPAIR.md`

## Explicit Non-Scope

- No terminal rendering extraction or behavior change.
- No prompt, MCP, tool registry, scheduler, IDE/VSCode, auth, policy, trust, or
  sandbox edits.
- No package split.
- No command behavior rewrites beyond the minimum needed to restore existing API
  compatibility and type safety.
- Do not touch package manager metadata or unrelated tests.

## Required Implementation Notes

- Start by reading the failing build output and the likely owner files in scope.
- Prefer a central compatibility repair over local casts in every command.
- Preserve existing command semantics for bug, chat, clear, compress, copy,
  restore, and rewind commands.
- If a method is no longer supported intentionally, stop and record the blocker
  instead of deleting command behavior.
- Keep any type widening local and justified; avoid `any` except where the
  current compatibility shape requires a narrowly documented bridge.

## Discard Criteria

Discard or stop if the repair would:

- require changing command behavior without a dedicated regression target;
- require broad changes outside the allowed command/client API files;
- weaken auth, policy, trust, sandbox, MCP, or IDE behavior;
- route new dependencies through broad barrels or package root exports;
- increase circular imports above baseline.

## Required Validation

- `npm --workspace @google/gemini-cli exec -- vitest run src/ui/commands/bugCommand.test.ts src/ui/commands/chatCommand.test.ts src/ui/commands/clearCommand.test.ts src/ui/commands/compressCommand.test.ts src/ui/commands/copyCommand.test.ts src/ui/commands/restoreCommand.test.ts src/ui/commands/rewindCommand.test.tsx --coverage.enabled=false`
- `npm run build --workspace @google/gemini-cli`
- `npm run build --workspace @google/gemini-cli-core`
- `npm --workspace @google/gemini-cli exec -- eslint src/ui/commands/bugCommand.ts src/ui/commands/bugCommand.test.ts src/ui/commands/chatCommand.ts src/ui/commands/chatCommand.test.ts src/ui/commands/clearCommand.ts src/ui/commands/clearCommand.test.ts src/ui/commands/compressCommand.ts src/ui/commands/compressCommand.test.ts src/ui/commands/copyCommand.ts src/ui/commands/copyCommand.test.ts src/ui/commands/restoreCommand.ts src/ui/commands/restoreCommand.test.ts src/ui/commands/rewindCommand.tsx src/ui/commands/rewindCommand.test.tsx --max-warnings 0`
- If core files are edited:
  `npm --workspace @google/gemini-cli-core exec -- eslint src/config/agent-loop-context.ts src/agent/legacy-agent-session.ts src/agent/legacy-agent-session.test.ts --max-warnings 0`
- `npm run autoresearch:eval:circular`
- `npm run docs:rerank-circular -- --target config/agent-loop-context.ts --target agent/legacy-agent-session.ts --top 25`
- `npm run docs:current-slice -- --check --handoff docs/process/SESSION_HANDOFF_2026-05-17_CLI_AGENT_LOOP_COMMAND_API_BUILD_REPAIR.md`
- `npm run docs:close-slice -- --json --dirty --handoff docs/process/SESSION_HANDOFF_2026-05-17_CLI_AGENT_LOOP_COMMAND_API_BUILD_REPAIR.md`
- `npm run docs:pre-commit-slice -- --staged --handoff docs/process/SESSION_HANDOFF_2026-05-17_CLI_AGENT_LOOP_COMMAND_API_BUILD_REPAIR.md`

## Process Closeout

- Fill `## What Changed`, `## Validation`, `## Workflow Friction`, `## Outcome`,
  `## Open Issues`, and `## Next Step`.
- Record whether the CLI build is green after the repair.
- Stage only scoped product/process files.
- Commit as `fix(cli): repair command client compatibility` if product files are
  edited and validation passes.

## What Changed

- Extended `AgentLoopGeminiClient` in
  `packages/core/src/config/agent-loop-context.ts` with the legacy
  command/session compatibility methods used by CLI commands: `getChat`,
  `setHistory`, `resetChat`, `tryCompressChat`, and `getChatRecordingService`.
- Kept the compatibility surface typed with existing core owners: `GeminiChat`,
  `ChatCompressionInfo`, and `ChatRecordingService`.
- Narrowed `rewindCommand.tsx` away from the full `GeminiClient` class by
  introducing a local `RewindGeminiClient` shape that only requires `setHistory`
  and `getChatRecordingService`.
- Removed the stale `sendMessageStream` mock field from
  `rewindCommand.test.tsx`; rewind no longer uses that method.
- No command behavior was changed.

## Validation

- validated for current `CLI Agent Loop Command API Build Repair`:
  - `npm --workspace @google/gemini-cli exec -- vitest run src/ui/commands/bugCommand.test.ts src/ui/commands/chatCommand.test.ts src/ui/commands/clearCommand.test.ts src/ui/commands/compressCommand.test.ts src/ui/commands/copyCommand.test.ts src/ui/commands/restoreCommand.test.ts src/ui/commands/rewindCommand.test.tsx --coverage.enabled=false`
    - PASS: 7 test files passed; 81 tests passed.
  - `npm run build --workspace @google/gemini-cli`
    - PASS.
  - `npm run build --workspace @google/gemini-cli-core`
    - PASS.
  - `npm --workspace @google/gemini-cli exec -- eslint src/ui/commands/bugCommand.ts src/ui/commands/bugCommand.test.ts src/ui/commands/chatCommand.ts src/ui/commands/chatCommand.test.ts src/ui/commands/clearCommand.ts src/ui/commands/clearCommand.test.ts src/ui/commands/compressCommand.ts src/ui/commands/compressCommand.test.ts src/ui/commands/copyCommand.ts src/ui/commands/copyCommand.test.ts src/ui/commands/restoreCommand.ts src/ui/commands/restoreCommand.test.ts src/ui/commands/rewindCommand.tsx src/ui/commands/rewindCommand.test.tsx --max-warnings 0`
    - PASS.
  - `npm --workspace @google/gemini-cli-core exec -- eslint src/config/agent-loop-context.ts src/agent/legacy-agent-session.ts src/agent/legacy-agent-session.test.ts --max-warnings 0`
    - PASS.
  - `npm run autoresearch:eval:circular`
    - PASS: no circular imports found; 0 new cycles beyond baseline.
  - `npm run docs:rerank-circular -- --target config/agent-loop-context.ts --target agent/legacy-agent-session.ts --top 25`
    - PASS: `cycleCount: 0`.
    - `config/agent-loop-context.ts`: `matchingCount: 0`, `matchingCycles: []`.
    - `agent/legacy-agent-session.ts`: `matchingCount: 0`, `matchingCycles: []`.
  - Helper-name circular evidence skipped: no new helper/source file was added.

## Workflow Friction

- The root cause was a contract drift: CLI commands still legitimately use
  legacy session/chat methods, but the execution-scoped `AgentLoopGeminiClient`
  interface only described the narrower scheduler/tool surface.
- One rewind test retained a stale `sendMessageStream` mock field from the older
  full-client shape; removing it avoided widening the compatibility contract
  with an unused method.

## Outcome

The CLI command/client API build blocker is repaired. `@google/gemini-cli` and
`@google/gemini-cli-core` builds are green again for this slice, so terminal
rendering contract work can resume from a green CLI package baseline.

## Open Issues

- The compatibility surface intentionally remains on `AgentLoopGeminiClient` so
  existing CLI command behavior remains stable.
- Future cleanup can split command-specific session compatibility from
  scheduler/tool execution context, but that should be a dedicated
  contract-design slice rather than mixed into terminal rendering work.

## Next Step

Return to the terminal rendering lane with a grouped contract-first handoff. The
next handoff should include `interactiveCli.tsx`, `AppContainer.tsx`, terminal
capability setup/negotiation, related keypress/notification consumers, and
screen-reader layout behavior before proposing any product extraction.
