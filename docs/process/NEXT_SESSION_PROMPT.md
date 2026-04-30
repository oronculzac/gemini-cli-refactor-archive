# Next Session Prompt

Use this file and the active handoff as the source of truth for continuing work.
If an older copied prompt or parent-directory note disagrees, follow this file.

## Start Here

1. Read [AGENTS.md](/home/tehbobas/Documents/dev/Codex/gem-cli/AGENTS.md),
   [program.md](/home/tehbobas/Documents/dev/Codex/gem-cli/program.md),
   [SESSION_BOOTSTRAP_PROMPT.md](/home/tehbobas/Documents/dev/Codex/gem-cli/docs/process/SESSION_BOOTSTRAP_PROMPT.md),
   [PLAN_VS_REALITY.md](/home/tehbobas/Documents/dev/Codex/gem-cli/docs/process/PLAN_VS_REALITY.md),
   [CURRENT_SLICE.md](/home/tehbobas/Documents/dev/Codex/gem-cli/docs/process/CURRENT_SLICE.md),
   and
   [GIT_PREFLIGHT.md](/home/tehbobas/Documents/dev/Codex/gem-cli/docs/process/GIT_PREFLIGHT.md).
2. Run
   `npm run docs:start-slice -- --handoff docs/process/SESSION_HANDOFF_2026-04-30_PROTOCOL.md --scope <relative-path>`
   before editing; if the worktree is dirty, declare the intended writable scope
   and let the guard block package switches on top of unrelated diffs.
3. Continue only the current slice or next step recorded in the active handoff.

## Current Branch State

- branch: `codex/refactor/main`
- active handoff:
  [SESSION_HANDOFF_2026-04-30_PROTOCOL.md](/home/tehbobas/Documents/dev/Codex/gem-cli/docs/process/SESSION_HANDOFF_2026-04-30_PROTOCOL.md)
- authority: trust this file,
  [CURRENT_SLICE.md](/home/tehbobas/Documents/dev/Codex/gem-cli/docs/process/CURRENT_SLICE.md),
  and the active handoff over any copied session prompt outside `docs/process/`

## Current Slice

- branch: `codex/refactor/main`
- writable scope used in practice:
  [shell-utils.ts](/home/tehbobas/Documents/dev/Codex/gem-cli/packages/core/src/utils/shell-utils.ts)
  with direct test surface
  [shell-utils.test.ts](/home/tehbobas/Documents/dev/Codex/gem-cli/packages/core/src/utils/shell-utils.test.ts)
  and generated resume docs under
  [docs/process](/home/tehbobas/Documents/dev/Codex/gem-cli/docs/process)
- hypothesis: keep `shell-utils.ts` strictly bounded to owner-local executable
  resolution by extracting executable access checks and PATH candidate expansion
  into private helpers, without changing absolute-path behavior, PATH search
  order, Windows extension order, `X_OK` access semantics, shell parser/spawn
  behavior, sandboxing, policy, trust, MCP, or runtime hub files
- fresh rerank: this shell-utils follow-up was kept as the active slice because
  its focused test was already green and the edit stayed inside one owner-local
  utility file; broader viable candidates were deferred to the next step
- previous kept code slice:
  [shell-utils.ts](/home/tehbobas/Documents/dev/Codex/gem-cli/packages/core/src/utils/shell-utils.ts)
  split Windows shell configuration selection into
  `getWindowsShellConfiguration()`
- previous kept process slice:
  [closeout-assist.js](/home/tehbobas/Documents/dev/Codex/gem-cli/scripts/closeout-assist.js),
  [update-current-slice.js](/home/tehbobas/Documents/dev/Codex/gem-cli/scripts/update-current-slice.js),
  [pre-commit-slice.js](/home/tehbobas/Documents/dev/Codex/gem-cli/scripts/pre-commit-slice.js),
  [pre-commit.js](/home/tehbobas/Documents/dev/Codex/gem-cli/scripts/pre-commit.js),
  and
  [close-slice.js](/home/tehbobas/Documents/dev/Codex/gem-cli/scripts/close-slice.js)
  replaced nested Node subprocess calls with in-process shared functions for
  closeout and pre-commit checks
- previous kept code slice:
  [models.ts](/home/tehbobas/Documents/dev/Codex/gem-cli/packages/core/src/config/models.ts)
  split `getDisplayString()` fallback display mapping into
  `getLegacyDisplayString()`
- previous kept process slice:
  [update-current-slice.js](/home/tehbobas/Documents/dev/Codex/gem-cli/scripts/update-current-slice.js)
  compacted generated process docs and rotated the detailed handoff history into
  [docs/process/archive](/home/tehbobas/Documents/dev/Codex/gem-cli/docs/process/archive)
- previous kept process slice:
  [workflow.js](/home/tehbobas/Documents/dev/Codex/gem-cli/scripts/workflow.js)
  hardened docs workflow command execution against false-positive sandbox
  `EPERM` from Node child-process calls
- previous kept code slice:
  [storage.ts](/home/tehbobas/Documents/dev/Codex/gem-cli/packages/core/src/config/storage.ts)
  split custom plans-dir resolution and containment into
  `resolveCustomPlansDir()`

## Next Step

- the `shell-utils.ts` executable-resolution helper split is now closed after
  this kept commit
- before opening another refactor slice, run a fresh repo scan/rerank from the
  compact active handoff and keep the next slice to one writable scope; the
  narrowest known candidate is the `fsErrorMessages.ts` Node filesystem error
  mapping split
- continue leaving `.artifacts/autoresearch/**` and `.codex` unstaged unless a
  future task explicitly owns those sidecars

## Default Commands

- `npm run docs:start-slice -- --handoff docs/process/SESSION_HANDOFF_2026-04-30_PROTOCOL.md --scope <relative-path>`
- `npm run docs:current-slice -- --handoff docs/process/SESSION_HANDOFF_2026-04-30_PROTOCOL.md`
- `npm run docs:close-slice -- --handoff docs/process/SESSION_HANDOFF_2026-04-30_PROTOCOL.md`
- `npm run docs:closeout-assist -- --handoff docs/process/SESSION_HANDOFF_2026-04-30_PROTOCOL.md`
- `npm run docs:pre-commit-slice -- --handoff docs/process/SESSION_HANDOFF_2026-04-30_PROTOCOL.md`
