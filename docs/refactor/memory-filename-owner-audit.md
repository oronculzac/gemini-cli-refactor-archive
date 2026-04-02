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

- attempted and blocked

Update:

- `packages/core/src/context/memory-filename-state.ts` was attempted with the
  same first-pass consumer migration as the `config/` version
- it also introduced the same `7` new circular cycles

Implication:

- the owner-family change from `config/` to `context/` was not enough
- the filename-state extraction itself is currently graph-toxic

## Recommended Next Owner

No placement candidate is currently validated.

What we know now:

- `config/` ownership fails
- `context/` ownership also fails
- `tools/` preserves the existing problem
- `prompts/` is the wrong ownership direction
- `utils/` remains possible in theory, but there is no evidence yet that it
  would behave differently from the two failed owner moves

## Rules For The Next Attempt

If we ever retry a new owner, it must:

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

Discard immediately if the next owner attempt:

- adds any new circular cycle
- forces imports through `contextManager.ts`, `config.ts`, or public barrels
- expands beyond filename state into path resolution or `Storage`

## Outcome

The next implementation attempt should not be another filename-state owner move.

The stronger conclusion now is:

- simple owner relocation is insufficient for this state
- the repo likely needs a broader rewrite around the config/prompt/utils/tool
  interaction before filename state can move safely
