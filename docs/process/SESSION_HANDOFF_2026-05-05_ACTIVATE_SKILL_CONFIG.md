# Session Handoff

Preferred compact entrypoint for the next session:

- [CURRENT_SLICE.md](/home/tehbobas/Documents/dev/Codex/gem-cli/docs/process/CURRENT_SLICE.md)

Previous handoff:

- [SESSION_HANDOFF_2026-05-04_STARTUP_PROFILER_CYCLE.md](/home/tehbobas/Documents/dev/Codex/gem-cli/docs/process/SESSION_HANDOFF_2026-05-04_STARTUP_PROFILER_CYCLE.md)

## Current Slice

- branch: `codex/refactor/main`
- active product repair slice: `ActivateSkillConfig` leaf to break
  `activate-skill.ts ↔ config.ts` 2-node cycle
- writable scope:
  - `packages/core/src/tools/activate-skill-config.ts` (new leaf)
  - `packages/core/src/tools/activate-skill.ts`
  - `packages/core/src/tools/activate-skill.test.ts`
  - `docs/process/SESSION_HANDOFF_2026-05-05_ACTIVATE_SKILL_CONFIG.md`
  - `docs/process/ACTIVE_SLICE_SCOPE.json`
  - `docs/process/CURRENT_SLICE.md`
  - `docs/process/GIT_PREFLIGHT.md`
  - `docs/process/NEXT_SESSION_PROMPT.md`
- discard criteria:
  - tests fail
  - build fails
  - eslint fails
  - the slice needs changes outside `activate-skill.ts`, its direct test, and
    the new config leaf

## Candidate Analysis (2026-05-05 Rerank)

Live circular eval on 2026-05-05 post-StartupTelemetryConfig commit: 86 new
cycles beyond baseline.

### Remaining direct 2-node cycles

From madge analysis against
`scripts/autoresearch/eval/circular-baseline-core-src.txt`:

| Cycle                                           | Complexity | Notes                                           |
| ----------------------------------------------- | ---------- | ----------------------------------------------- |
| `config/config.ts ↔ context/contextManager.ts` | High       | many memory/context methods and storage access  |
| `config/config.ts ↔ tools/activate-skill.ts`   | Low        | skill manager plus workspace-context add only   |
| `config/config.ts ↔ tools/edit.ts`             | High       | LLM correction, IDE diff, path policy, storage  |
| `config/config.ts ↔ tools/trackerTools.ts`     | Medium     | tracker service only but broad tool file        |
| `config/config.ts ↔ tools/write-file.ts`       | High       | LLM correction, IDE diff, path policy, storage  |
| `config/config.ts ↔ utils/extensionLoader.ts`  | High       | extension lifecycle, MCP, hooks, skills, memory |

### Candidate chosen: `activate-skill.ts`

This is the narrowest remaining direct config/tool cycle. The back-edge is
`activate-skill.ts` importing `type { Config }` only to access:

- `getSkillManager().getSkill(name)`
- `getSkillManager().getSkills()`
- `getSkillManager().activateSkill(name)`
- `getWorkspaceContext().addDirectory(path)`

These can be expressed as a small structural leaf interface without importing
`Config`, skills manager internals, MCP, policy, trust, or sandbox surfaces.

### Cycle to break

`config/config.ts → tools/activate-skill.ts` because config creates the tool,
and `tools/activate-skill.ts → config/config.ts` because the tool imports
`Config` for its constructor and invocation config types.

Breaking the `activate-skill.ts → config.ts` type edge should eliminate the
2-node cycle.

### Fix plan

1. Create `packages/core/src/tools/activate-skill-config.ts` as a zero-import
   leaf defining the minimal `ActivateSkillConfig`, `ActivateSkillManagerLike`,
   `ActivateSkillWorkspaceContextLike`, and `ActivateSkillLike` structural types
   needed by the tool.
2. Update `packages/core/src/tools/activate-skill.ts` to import
   `ActivateSkillConfig` from the leaf instead of `Config`.
3. Update `packages/core/src/tools/activate-skill.test.ts` mocks if needed.
4. Do not edit `config/config.ts` unless TypeScript proves structural typing is
   insufficient.

## Validation

- validated for current ActivateSkillConfig preparation slice:
  - focused test: not run; skipped because this commit only records the next
    slice scope and rerank evidence, with no product code changes.
  - touched package build: not run; skipped because this commit only records the
    next slice scope and rerank evidence, with no product code changes.
  - targeted eslint: not run; skipped because this commit only records the next
    slice scope and rerank evidence, with no product code changes.
  - circular advisory: `npm run autoresearch:eval:circular` exited 1 with
    `86 new cycles beyond baseline`.
  - helper-name circular evidence for `activate-skill-config.ts`: not yet
    applicable; no helper file has been added in this preparation commit.
  - target-cycle evidence for `config/config.ts + tools/activate-skill.ts`: live
    madge target check returned
    `{"target":"config/config.ts + tools/activate-skill.ts","cycleCount":123,"matchingCycles":[["config/config.ts","tools/activate-skill.ts"]]}`.

## What Changed

- Recorded the ActivateSkillConfig extraction as the next active scoped slice.
- Previous product slice committed at `d84364858`.

## Outcome

- Baseline going into the next slice: 86 new cycles beyond baseline.
- Expected: −1 by removing the direct
  `config/config.ts ↔ tools/activate-skill.ts` cycle.

## Open Issues

- None for the preparation step. During implementation, discard if the
  structural config leaf starts expanding into skill loading, extension loading,
  MCP, policy, trust, sandbox, or config initialization behavior.

## Next Step

- Create `activate-skill-config.ts`, update `activate-skill.ts`, run the focused
  activate-skill test, build, eslint, circular eval, and live madge zero-match
  checks for `activate-skill-config.ts` plus
  `config/config.ts + tools/activate-skill.ts`.
