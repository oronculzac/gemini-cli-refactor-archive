# Git Preflight

- refreshed at: `2026-05-06T01:25:44.129Z`
- branch: `codex/refactor/main`
- active handoff:
  [SESSION_HANDOFF_2026-05-06_SANDBOX_POLICY_MANAGER_CONTRACT.md](/home/tehbobas/Documents/dev/Codex/gem-cli/docs/process/SESSION_HANDOFF_2026-05-06_SANDBOX_POLICY_MANAGER_CONTRACT.md)

## Working Tree

Exact working tree output is intentionally omitted from generated docs; run
`git status --short --branch` locally before editing or committing.

## Continue Safely

- keep one writable scope at a time
- this file intentionally omits exact dirty paths; use live
  `git status --short --branch` before editing or committing
- if the active diff is not part of the next seam, commit it or discard it
  before switching work
- when bootstrapping a dirty worktree, run
  `npm run docs:start-slice -- --handoff docs/process/SESSION_HANDOFF_2026-05-06_SANDBOX_POLICY_MANAGER_CONTRACT.md --scope docs/process/SESSION_HANDOFF_2026-05-06_SANDBOX_POLICY_MANAGER_CONTRACT.md --scope packages/core/src/policy/sandboxPolicyManager.ts --scope packages/core/src/sandbox/linux/LinuxSandboxManager.test.ts --scope packages/core/src/sandbox/linux/LinuxSandboxManager.ts --scope packages/core/src/sandbox/macos/MacOsSandboxManager.ts --scope packages/core/src/sandbox/macos/seatbeltArgsBuilder.test.ts --scope packages/core/src/sandbox/macos/seatbeltArgsBuilder.ts --scope packages/core/src/sandbox/windows/WindowsSandboxManager.test.ts --scope packages/core/src/sandbox/windows/WindowsSandboxManager.ts --scope packages/core/src/services/sandboxManager.test.ts --scope packages/core/src/services/sandboxManager.ts`
  and let the scope guard fail fast if you are trying to switch packages on top
  of unrelated dirty files
- before choosing a commit split, run
  `npm run docs:closeout-assist -- --handoff docs/process/SESSION_HANDOFF_2026-05-06_SANDBOX_POLICY_MANAGER_CONTRACT.md`
  to get suggested change groups and non-destructive closeout options
- before committing on a refactor branch, run
  `npm run docs:pre-commit-slice -- --handoff docs/process/SESSION_HANDOFF_2026-05-06_SANDBOX_POLICY_MANAGER_CONTRACT.md`
  or let the `pre-commit` hook enforce the same staged-slice checks
  automatically
- do not edit protected surfaces such as `results.tsv`, `harness/**`, or
  `docs/refactor/**`
- when `harness/run-config.json` does not match the active package lane, use
  touched-package build/tests plus root build as the default floor and record
  skipped harness checks with rationale in the handoff
- refresh the bootstrap docs after handoff updates with
  `npm run docs:current-slice -- --handoff docs/process/SESSION_HANDOFF_2026-05-06_SANDBOX_POLICY_MANAGER_CONTRACT.md`
