# Next Session Prompt

## Start Here

1. Read [AGENTS.md](/home/tehbobas/Documents/dev/Codex/gem-cli/AGENTS.md),
   [program.md](/home/tehbobas/Documents/dev/Codex/gem-cli/program.md),
   [SESSION_BOOTSTRAP_PROMPT.md](/home/tehbobas/Documents/dev/Codex/gem-cli/docs/process/SESSION_BOOTSTRAP_PROMPT.md),
   [PLAN_VS_REALITY.md](/home/tehbobas/Documents/dev/Codex/gem-cli/docs/process/PLAN_VS_REALITY.md),
   [CURRENT_SLICE.md](/home/tehbobas/Documents/dev/Codex/gem-cli/docs/process/CURRENT_SLICE.md),
   and
   [GIT_PREFLIGHT.md](/home/tehbobas/Documents/dev/Codex/gem-cli/docs/process/GIT_PREFLIGHT.md).
2. Run
   `npm run docs:start-slice -- --handoff docs/process/SESSION_HANDOFF_2026-04-10_PROTOCOL.md --scope <relative-path>`
   before editing; if the worktree is dirty, declare the intended writable scope
   and let the guard block package switches on top of unrelated diffs.
3. Continue only the current slice or next step recorded in the active handoff.

## Current Branch State

- branch: `codex/refactor/main`
- active handoff:
  [SESSION_HANDOFF_2026-04-10_PROTOCOL.md](/home/tehbobas/Documents/dev/Codex/gem-cli/docs/process/SESSION_HANDOFF_2026-04-10_PROTOCOL.md)

## Current Slice

- branch: `codex/refactor/main`
- writable scope used in practice: narrow CLI hook protocol-contract seam in
  [packages/cli/src/ui/hooks/slashCommandProcessor.ts](/home/tehbobas/Documents/dev/Codex/gem-cli/packages/cli/src/ui/hooks/slashCommandProcessor.ts)
  with its touched validation anchored by
  [packages/cli/src/ui/hooks/slashCommandProcessor.test.tsx](/home/tehbobas/Documents/dev/Codex/gem-cli/packages/cli/src/ui/hooks/slashCommandProcessor.test.tsx)
- hypothesis: the CLI slash-command processor can import the protocol-owned
  `ToolConfirmationOutcome` enum directly from `@google/gemini-cli-protocol`
  instead of via `@google/gemini-cli-core`, reducing cross-package coupling in
  one narrow hook seam without changing behavior

## Next Step

- continue the same CLI protocol-contract lane with
  [packages/cli/src/ui/hooks/useGeminiStream.ts](/home/tehbobas/Documents/dev/Codex/gem-cli/packages/cli/src/ui/hooks/useGeminiStream.ts)
  and
  [packages/cli/src/ui/hooks/useGeminiStream.test.tsx](/home/tehbobas/Documents/dev/Codex/gem-cli/packages/cli/src/ui/hooks/useGeminiStream.test.tsx),
  swapping the direct `ToolConfirmationOutcome` import to
  `@google/gemini-cli-protocol` and rerunning the touched hook test, CLI build,
  and advisory architecture check
- refresh
  [CURRENT_SLICE.md](/home/tehbobas/Documents/dev/Codex/gem-cli/docs/process/CURRENT_SLICE.md)
  and the resume docs after future handoff updates with
  `npm run docs:current-slice -- --handoff docs/process/SESSION_HANDOFF_2026-04-10_PROTOCOL.md`

## Default Commands

- `npm run docs:start-slice -- --handoff docs/process/SESSION_HANDOFF_2026-04-10_PROTOCOL.md --scope <relative-path>`
- `npm run docs:current-slice -- --handoff docs/process/SESSION_HANDOFF_2026-04-10_PROTOCOL.md`
- `npm run docs:close-slice -- --handoff docs/process/SESSION_HANDOFF_2026-04-10_PROTOCOL.md`
- `npm run docs:closeout-assist -- --handoff docs/process/SESSION_HANDOFF_2026-04-10_PROTOCOL.md`
- `npm run docs:pre-commit-slice -- --handoff docs/process/SESSION_HANDOFF_2026-04-10_PROTOCOL.md`
