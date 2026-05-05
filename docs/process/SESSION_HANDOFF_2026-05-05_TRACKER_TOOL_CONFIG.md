# Session Handoff

Preferred compact entrypoint for the next session:

- [CURRENT_SLICE.md](/home/tehbobas/Documents/dev/Codex/gem-cli/docs/process/CURRENT_SLICE.md)

Previous handoff:

- [SESSION_HANDOFF_2026-05-05_ACTIVATE_SKILL_CONFIG.md](/home/tehbobas/Documents/dev/Codex/gem-cli/docs/process/SESSION_HANDOFF_2026-05-05_ACTIVATE_SKILL_CONFIG.md)

## Current Slice

- branch: `codex/refactor/main`
- active product repair slice: `TrackerToolConfig` leaf to break
  `trackerTools.ts ↔ config.ts` 2-node cycle
- writable scope:
  - `packages/core/src/tools/tracker-tool-config.ts` (new leaf)
  - `packages/core/src/tools/trackerTools.ts`
  - `packages/core/src/tools/trackerTools.test.ts`
  - `docs/process/SESSION_HANDOFF_2026-05-05_TRACKER_TOOL_CONFIG.md`
  - `docs/process/ACTIVE_SLICE_SCOPE.json`
  - `docs/process/CURRENT_SLICE.md`
  - `docs/process/GIT_PREFLIGHT.md`
  - `docs/process/NEXT_SESSION_PROMPT.md`
- discard criteria:
  - tests fail
  - build fails
  - eslint fails
  - the slice needs product changes outside `trackerTools.ts`, its direct test,
    and the new tracker config leaf

## Candidate Analysis (2026-05-05 Rerank)

Live circular eval on 2026-05-05 post-ActivateSkillConfig commit: 85 new cycles
beyond baseline.

### Remaining direct 2-node cycles

From madge analysis against
`scripts/autoresearch/eval/circular-baseline-core-src.txt`:

| Cycle                                           | Complexity | Notes                                           |
| ----------------------------------------------- | ---------- | ----------------------------------------------- |
| `config/config.ts ↔ context/contextManager.ts` | High       | many memory/context methods and storage access  |
| `config/config.ts ↔ tools/edit.ts`             | High       | LLM correction, IDE diff, path policy, storage  |
| `config/config.ts ↔ tools/trackerTools.ts`     | Low/Med    | only needs `getTrackerService()` from config    |
| `config/config.ts ↔ tools/write-file.ts`       | High       | LLM correction, IDE diff, path policy, storage  |
| `config/config.ts ↔ utils/extensionLoader.ts`  | High       | extension lifecycle, MCP, hooks, skills, memory |

### Candidate chosen: `trackerTools.ts`

This is the narrowest remaining direct config/tool cycle after
`activate-skill.ts`. The back-edge is `trackerTools.ts` importing
`type { Config }` solely so every tracker tool invocation can call
`config.getTrackerService()`.

### Cycle to break

`config/config.ts → tools/trackerTools.ts` because config creates the tracker
tools, and `tools/trackerTools.ts → config/config.ts` because tracker tools
import `Config` for constructor and invocation config types.

Breaking the `trackerTools.ts → config.ts` type edge should eliminate the 2-node
cycle.

### Fix plan

1. Create `packages/core/src/tools/tracker-tool-config.ts`.
2. Prefer a zero-import structural interface if it stays small. If the service
   method surface becomes too broad, use a type-only service import but record
   why the leaf is not zero-import.
3. Update `trackerTools.ts` constructors/invocations to use `TrackerToolConfig`
   instead of `Config`.
4. Update `trackerTools.test.ts` mocks if needed.
5. Do not edit `config/config.ts` unless TypeScript proves structural typing is
   insufficient.

## Validation

- validated for current TrackerToolConfig preparation slice:
  - focused test: not run; skipped because this commit only records the next
    slice scope and rerank evidence, with no product code changes.
  - touched package build: not run; skipped because this commit only records the
    next slice scope and rerank evidence, with no product code changes.
  - targeted eslint: not run; skipped because this commit only records the next
    slice scope and rerank evidence, with no product code changes.
  - circular advisory: `npm run autoresearch:eval:circular` exited 1 with
    `85 new cycles beyond baseline`.
  - helper-name circular evidence for `tracker-tool-config.ts`: not yet
    applicable; no helper file has been added in this preparation commit.
  - target-cycle evidence for `config/config.ts + tools/trackerTools.ts`: live
    madge target check returned
    `{"target":"config/config.ts + tools/trackerTools.ts","cycleCount":122,"matchingCycles":[["config/config.ts","tools/trackerTools.ts"]]}`.

## What Changed

- Recorded the TrackerToolConfig extraction as the next active scoped slice.
- Previous product slice committed at `a8cfadf11`.

## Outcome

- Baseline going into the next slice: 85 new cycles beyond baseline.
- Expected: −1 by removing the direct
  `config/config.ts ↔ tools/trackerTools.ts` cycle.

## Open Issues

- None for the preparation step. During implementation, discard if the tracker
  config leaf starts expanding into tracker persistence, broader config
  initialization, policy, trust, sandbox, MCP, or unrelated tool behavior.

## Next Step

- Create `tracker-tool-config.ts`, update `trackerTools.ts`, run the focused
  tracker tools test, build, eslint, circular eval, and live madge zero-match
  checks for `tracker-tool-config.ts` plus
  `config/config.ts + tools/trackerTools.ts`.
