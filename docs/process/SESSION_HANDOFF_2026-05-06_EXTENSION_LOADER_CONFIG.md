# Session Handoff

Preferred compact entrypoint for the next session:

- [CURRENT_SLICE.md](/home/tehbobas/Documents/dev/Codex/gem-cli/docs/process/CURRENT_SLICE.md)

Previous handoff:

- [SESSION_HANDOFF_2026-05-06_IGNORE_PATTERNS_CONFIG.md](/home/tehbobas/Documents/dev/Codex/gem-cli/docs/process/SESSION_HANDOFF_2026-05-06_IGNORE_PATTERNS_CONFIG.md)

## Current Slice

- branch: `codex/refactor/main`
- active product repair slice: break the
  `config/config.ts -> utils/extensionLoader.ts` cycle by replacing
  `ExtensionLoader`'s concrete `Config` type dependency with a local structural
  contract
- writable scope:
  - `packages/core/src/utils/extensionLoader.ts`
  - `packages/core/src/utils/extensionLoader.test.ts`
  - `docs/process/SESSION_HANDOFF_2026-05-06_EXTENSION_LOADER_CONFIG.md`
  - `docs/process/ACTIVE_SLICE_SCOPE.json`
  - `docs/process/CURRENT_SLICE.md`
  - `docs/process/GIT_PREFLIGHT.md`
  - `docs/process/NEXT_SESSION_PROMPT.md`
- discard criteria:
  - focused extensionLoader tests fail
  - touched package build fails
  - targeted eslint fails
  - live madge still shows `utils/extensionLoader.ts + config/config.ts` in a
    cycle
  - the slice changes extension activation order, MCP start/stop behavior,
    policy rule/checker registration, Gemini tool refresh, memory refresh, hook
    initialization, agent registry reload, skill reload, runtime-hub exports,
    auth, trust, sandbox, or MCP semantics
  - the fix requires editing `packages/core/src/utils/memoryDiscovery.ts`; stop
    and report so the scope can be expanded deliberately

## Candidate Analysis

Clean tree after `32f6edb13` reports
`64 new circular import cycle(s) detected beyond baseline` from
`npm run autoresearch:eval:circular`.

Candidate:

- `config/config.ts + utils/extensionLoader.ts`: live madge target check
  returned
  `{"target":"config/config.ts + utils/extensionLoader.ts","cycleCount":119,"matchingCount":1,"sample":[["config/config.ts","utils/extensionLoader.ts"]]}`

Cause:

- `utils/extensionLoader.ts` imports concrete `Config`, but `ExtensionLoader`
  only needs a bounded extension runtime surface: MCP extension start/stop,
  policy add/remove, optional Gemini tool refresh, extension-reload flag, memory
  refresh config, hook initialization, agent registry reload, and skill reload.
- Replacing the concrete type with a file-local structural contract should
  remove the direct config cycle without changing extension behavior.

## Fix Plan

1. In `packages/core/src/utils/extensionLoader.ts`, remove
   `import type { Config } from '../config/config.js';`.
2. Add a local exported structural contract such as `ExtensionLoaderConfig`.
   Include every method needed by `refreshServerHierarchicalMemory(this.config)`
   and by this file's direct calls. It is acceptable to use
   `Parameters<typeof refreshServerHierarchicalMemory>[0]` only if the MCP
   manager remains typed with start, stop, and instruction access.
3. Change `protected config` and `start(config)` to use `ExtensionLoaderConfig`.
4. Update `packages/core/src/utils/extensionLoader.test.ts` to remove the
   concrete `Config` import. Import `GeminiCLIExtension` from
   `../config/types.js` and type the mock against the local extension-loader
   contract.
5. Preserve all existing assertions around MCP start/stop, policy add/remove,
   memory refresh, hook initialization, agent registry reload, skill reload, and
   Gemini `setTools()`.
6. Validate with focused extensionLoader tests, package build, targeted eslint,
   `npm run autoresearch:eval:circular`, and live madge zero-match evidence for
   `utils/extensionLoader.ts + config/config.ts`.

## What Changed

- Reranked from a clean tree after committing the ignorePatterns config contract
  slice.
- Selected the extensionLoader config seam because it is a direct one-cycle
  concrete `Config` type edge with explicit behavior tests.
- No product files have been edited in this preparation step.

## Validation

- validated for current extensionLoader config slice:
  - focused test command/result: skipped for preparation only; run
    `npm --workspace @google/gemini-cli-core exec -- vitest run src/utils/extensionLoader.test.ts --coverage.enabled=false`
    after the product edit.
  - touched package build command/result: skipped for preparation only; run
    `npm --workspace @google/gemini-cli-core run build` after the product edit.
  - targeted eslint command/result: skipped for preparation only; run
    `npm --workspace @google/gemini-cli-core exec -- eslint src/utils/extensionLoader.ts src/utils/extensionLoader.test.ts --max-warnings 0`
    after the product edit.
  - circular advisory command/result: `npm run autoresearch:eval:circular`
    exited 1 with `64 new circular import cycle(s) detected beyond baseline`.
  - helper-name circular evidence: skipped for preparation only; the intended
    helper is the existing source file `utils/extensionLoader.ts`, so record a
    live madge helper check with `matchingCycles: []` after the product edit.
  - target-cycle circular evidence: live madge target check returned
    `{"target":"config/config.ts + utils/extensionLoader.ts","cycleCount":119,"matchingCount":1,"sample":[["config/config.ts","utils/extensionLoader.ts"]]}`.

## Outcome

- decision: prepared for implementation.
- rationale: this is the next bounded non-GeneralistAgent candidate; it has a
  direct target cycle and direct tests, while still needing explicit guardrails
  because the extension loader owns several runtime side effects.

## Open Issues

- Do not retry the narrow GeneralistAgent type-only slice. A real fix there
  needs a wider prompt ownership plan around `core/prompts.ts`,
  `prompts/promptProvider.ts`, and `config/agent-loop-context.ts`.
- Keep `EditTool` and `WriteFileTool` config seams as later candidates; they
  have more runtime surface than this extensionLoader type-contract slice.
- If the extensionLoader fix truly needs `memoryDiscovery.ts` type exports, stop
  and expand the writable scope before editing it.

## Next Step

- Start this slice with
  `npm run docs:start-slice -- --handoff docs/process/SESSION_HANDOFF_2026-05-06_EXTENSION_LOADER_CONFIG.md --scope docs/process/SESSION_HANDOFF_2026-05-06_EXTENSION_LOADER_CONFIG.md --scope packages/core/src/utils/extensionLoader.ts --scope packages/core/src/utils/extensionLoader.test.ts`,
  then implement the local `ExtensionLoaderConfig` contract and validate it.
