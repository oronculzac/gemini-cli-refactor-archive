# Memory Filename Owner Audit

## Purpose

Choose the next owner location for memory filename state after the first Phase 3
rewrite attempt failed when the state module lived under `config/`.

This audit is about placement, not behavior. The filename state itself is still
small. The difficulty is choosing a module location that does not drag the wrong
graph into the import path.

## What Just Failed

Attempted owner:

- `packages/core/src/config/memory-filename-state.ts`

Attempted migrations:

- `config.ts`
- `promptProvider.ts`
- `snippets.ts`
- `ignorePatterns.ts`
- `memoryDiscovery.ts`

Result:

- `7` new circular cycles
- failures propagated through config and shell-service paths

Conclusion:

- the state owner cannot currently live under `config/`

## Placement Constraints

The next owner must:

- support reads from prompt and memory discovery paths
- support writes from config initialization
- avoid `Storage`
- avoid `tools.ts`
- avoid turning a high-pressure module family into the new shared hub

## Candidate Locations

### 1. `config/`

Pros:

- semantically close to config initialization

Cons:

- already failed
- made `config.ts` and neighboring config/runtime paths part of the shared state
  graph

Status:

- blocked

### 2. `tools/`

Pros:

- already owns the current implementation

Cons:

- preserves the exact problem we are trying to remove
- keeps read-only consumers importing from a runtime-heavy tool module

Status:

- not a real rewrite

### 3. `utils/`

Pros:

- accessible from config, prompt, and discovery paths
- semantically plausible for small pure state helpers

Cons:

- `utils/` is already one of the broadest graph surfaces in the repo
- recent cycle output already crossed `utils/events.ts`, so careless placement
  here risks creating another graph hub

Status:

- possible but risky

### 4. `prompts/`

Pros:

- close to one major read-only consumer

Cons:

- config and discovery would then depend on a prompts-owned module
- wrong ownership direction

Status:

- reject

### 5. `context/`

Pros:

- narrower than `utils/`
- semantically closer to shared runtime context than `config/` or `prompts/`
- already houses cross-cutting but not tool-owned session/context concerns

Cons:

- still participates in client/config flows, so it is not automatically safe
- needs a very small pure file with no back-edges

Status:

- best next candidate

## Recommended Next Owner

Best next candidate:

- `packages/core/src/context/memory-filename-state.ts`

Why:

- it avoids both blocked families:
  - `config/`
  - `tools/`
- it gives prompt/discovery/config a neutral read/write home
- it is narrower and less globally loaded than `utils/`

## Rules For The Next Attempt

If we try a `context/` owner, it must:

- contain only:
  - `DEFAULT_CONTEXT_FILENAME`
  - `setGeminiMdFilename`
  - `getCurrentGeminiMdFilename`
  - `getAllGeminiMdFilenames`
- import nothing except built-in language features
- avoid re-exports through package barrels
- migrate only:
  - `config.ts`
  - `promptProvider.ts`
  - `snippets.ts`
  - `ignorePatterns.ts`
  - `memoryDiscovery.ts`
- leave tests and compatibility updates strictly mechanical

## Kill Criteria

Discard immediately if the `context/` owner attempt:

- adds any new circular cycle
- forces imports through `contextManager.ts`, `config.ts`, or public barrels
- expands beyond filename state into path resolution or `Storage`

## Outcome

The next implementation attempt should not reuse `config/` ownership.

If we proceed, the best next code seam is:

- a pure `context/memory-filename-state.ts` owner

If that fails too, the repo likely needs a broader rewrite than a simple owner
move for this state.
