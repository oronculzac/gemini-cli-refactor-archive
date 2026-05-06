# Session Handoff

Preferred compact entrypoint for the next session:

- [CURRENT_SLICE.md](/home/tehbobas/Documents/dev/Codex/gem-cli/docs/process/CURRENT_SLICE.md)

Previous handoff:

- [SESSION_HANDOFF_2026-05-06_EXTENSION_LOADER_CONFIG.md](/home/tehbobas/Documents/dev/Codex/gem-cli/docs/process/SESSION_HANDOFF_2026-05-06_EXTENSION_LOADER_CONFIG.md)

## Current Slice

- branch: `codex/refactor/main`
- active product repair slice: break the
  `utils/shell-utils.ts -> services/sandboxManager.ts -> sandbox/*/commandSafety.ts -> utils/shell-utils.ts`
  cycle by replacing `shell-utils.ts`'s sandbox-manager service dependency with
  a local shell execution contract and local no-sandbox fallback
- writable scope:
  - `packages/core/src/utils/shell-utils.ts`
  - `packages/core/src/utils/shell-utils.test.ts`
  - `docs/process/SESSION_HANDOFF_2026-05-06_SHELL_UTILS_SANDBOX_CONTRACT.md`
  - `docs/process/ACTIVE_SLICE_SCOPE.json`
  - `docs/process/CURRENT_SLICE.md`
  - `docs/process/GIT_PREFLIGHT.md`
  - `docs/process/NEXT_SESSION_PROMPT.md`
- discard criteria:
  - focused shell-utils tests fail
  - touched package build fails
  - targeted eslint fails
  - live madge still shows `utils/shell-utils.ts + services/sandboxManager.ts`
    in a cycle
  - the slice changes command parsing, shell wrapper stripping, safe/dangerous
    command classification, sandbox policy behavior, environment sanitization,
    spawn/streaming output semantics, runtime-hub exports, auth, policy, trust,
    or MCP behavior
  - the fix requires editing `packages/core/src/services/sandboxManager.ts` or
    `packages/core/src/sandbox/**/commandSafety.ts`; stop and report so the
    scope can be expanded deliberately

## Candidate Analysis

Clean tree after `a2b1a7e9b` reports
`63 new circular import cycle(s) detected beyond baseline` from
`npm run autoresearch:eval:circular`.

Candidate:

- `services/sandboxManager.ts + utils/shell-utils.ts`: live madge target check
  returned
  `{"target":"services/sandboxManager.ts + utils/shell-utils.ts","matchingCount":2,"sample":[["utils/shell-utils.ts","services/sandboxManager.ts","sandbox/utils/commandSafety.ts"],["utils/shell-utils.ts","services/sandboxManager.ts","sandbox/windows/commandSafety.ts"]]}`

Cause:

- `utils/shell-utils.ts` imports `SandboxManager` and `NoopSandboxManager` from
  `services/sandboxManager.ts` only to type and create the optional sandbox
  manager used by `spawnAsync` and `execStreaming`.
- `services/sandboxManager.ts` imports POSIX and Windows command-safety modules.
  Those command-safety modules import shell parsing helpers from
  `utils/shell-utils.ts`, completing two cycles.
- A local shell-only contract in `shell-utils.ts` can remove the
  `shell-utils.ts -> services/sandboxManager.ts` edge without moving command
  safety or changing sandbox manager behavior.

## Fix Plan

1. In `packages/core/src/utils/shell-utils.ts`, remove imports from
   `../services/sandboxManager.js`.
2. Add a file-local structural contract for the subset used by shell execution:
   a `prepareCommand(...)` method that accepts command, args, cwd, and env and
   returns prepared program, args, and env.
3. Replace the `new NoopSandboxManager()` fallback with a local helper that
   preserves the existing no-sandbox behavior: pass through command and args
   while sanitizing env with `sanitizeEnvironment` and
   `getSecureSanitizationConfig`.
4. Keep `spawnAsync` and `execStreaming` external behavior unchanged, including
   custom `options.sandboxManager` support.
5. Update `packages/core/src/utils/shell-utils.test.ts` only if needed for the
   local contract or to cover the fallback sanitization behavior.
6. Validate with focused shell-utils tests, package build, targeted eslint,
   `npm run autoresearch:eval:circular`, and live madge zero-match evidence for
   `utils/shell-utils.ts + services/sandboxManager.ts`.

## What Changed

- Committed the extensionLoader config contract slice as `a2b1a7e9b`.
- Reranked from a clean tree and selected the shell-utils sandbox seam because
  it is a direct two-cycle target with a small local fix.
- Deliberately did not select `agents/subagent-tool.ts`: that seam has higher
  apparent count but includes wider paths through `subagent-tool-wrapper`,
  browser invocation, scheduler, and the direct config edge. A narrow type-only
  slice there is likely to fail zero-match evidence.

## Validation

- validated for current shell-utils sandbox contract slice:
  - focused test command/result:
    `npm --workspace @google/gemini-cli-core exec -- vitest run src/utils/shell-utils.test.ts --coverage.enabled=false`
    passed with 59 passed and 1 skipped.
  - touched package build command/result:
    `npm --workspace @google/gemini-cli-core run build` passed.
  - targeted eslint command/result:
    `npm --workspace @google/gemini-cli-core exec -- eslint src/utils/shell-utils.ts src/utils/shell-utils.test.ts --max-warnings 0`
    passed.
  - circular advisory command/result: `npm run autoresearch:eval:circular`
    exited 1 with `62 new circular import cycle(s) detected beyond baseline`.
  - helper-name circular evidence: live madge helper check returned
    `{"target":"utils/shell-utils.ts","cycleCount":116,"matchingCount":0,"matchingCycles":[]}`.
  - target-cycle circular evidence: live madge target check returned
    `{"target":"services/sandboxManager.ts + utils/shell-utils.ts","cycleCount":116,"matchingCount":0,"matchingCycles":[]}`.

## Outcome

- decision: implemented the local shell sandbox contract with no
  `services/sandboxManager.ts` import in `utils/shell-utils.ts`.
- rationale: this is a bounded non-GeneralistAgent, non-subagent seam; the
  external `SandboxManager` edge was removed while preserving command and
  environment behavior through a local no-sandbox command preparer.

## Open Issues

- Do not retry the narrow GeneralistAgent type-only slice. A real fix there
  needs a wider prompt ownership plan around `core/prompts.ts`,
  `prompts/promptProvider.ts`, and `config/agent-loop-context.ts`.
- Do not start a narrow `agents/subagent-tool.ts` type-only slice. The current
  cycle evidence shows broad paths through wrapper/browser/scheduler code, so
  that seam needs its own design before implementation.
- Keep `EditTool`, `WriteFileTool`, and MCP manager seams as later candidates;
  they have more runtime surface than this shell-utils sandbox contract slice.

## Next Step

- Commit this product slice, then rerank the next circular candidate from a
  clean tree. Do not retry the narrow GeneralistAgent or subagent-tool type-only
  slices.
