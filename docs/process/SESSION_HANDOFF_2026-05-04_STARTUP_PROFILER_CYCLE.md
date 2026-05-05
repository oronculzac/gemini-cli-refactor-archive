# Session Handoff

Preferred compact entrypoint for the next session:

- [CURRENT_SLICE.md](/home/tehbobas/Documents/dev/Codex/gem-cli/docs/process/CURRENT_SLICE.md)

Previous handoff:

- [SESSION_HANDOFF_2026-05-04_TOOL_CONFIG_EXTRACTION.md](/home/tehbobas/Documents/dev/Codex/gem-cli/docs/process/SESSION_HANDOFF_2026-05-04_TOOL_CONFIG_EXTRACTION.md)

## Current Slice

- branch: `codex/refactor/main`
- active product repair slice: `StartupTelemetryConfig` leaf to break
  `startupProfiler.ts ↔ config.ts` 2-node cycle
- writable scope:
  - `packages/core/src/telemetry/startup-telemetry-config.ts` (new leaf)
  - `packages/core/src/telemetry/startupProfiler.ts`
  - `packages/core/src/telemetry/startupProfiler.test.ts`
  - `docs/process/SESSION_HANDOFF_2026-05-04_STARTUP_PROFILER_CYCLE.md`
  - `docs/process/ACTIVE_SLICE_SCOPE.json`
  - `docs/process/CURRENT_SLICE.md`
  - `docs/process/GIT_PREFLIGHT.md`
  - `docs/process/NEXT_SESSION_PROMPT.md`
- discard criteria:
  - tests fail
  - build fails
  - eslint fails

## Candidate Analysis (2026-05-04 Rerank)

Live circular eval on 2026-05-04 post-ToolConfig commit: 87 new cycles beyond
baseline.

### New 2-node cycles identified

From python analysis against baseline, new 2-node cycles beyond baseline:

| Cycle                                              | Complexity | Notes                                                                    |
| -------------------------------------------------- | ---------- | ------------------------------------------------------------------------ |
| `config/config.ts ↔ telemetry/startupProfiler.ts` | Low        | flush() takes Config; only 4 Config methods used via getCommonAttributes |
| `config/config.ts ↔ context/contextManager.ts`    | High       | 8+ Config methods used                                                   |
| `config/config.ts ↔ tools/activate-skill.ts`      | Medium     | getSkillManager() used                                                   |
| `config/config.ts ↔ tools/edit.ts`                | High       | needs getBaseLlmClient()                                                 |
| `config/config.ts ↔ tools/trackerTools.ts`        | Medium     | getTrackerService() only, but TrackerService → config                    |
| `config/config.ts ↔ tools/write-file.ts`          | High       | needs getBaseLlmClient()                                                 |
| `config/config.ts ↔ utils/extensionLoader.ts`     | High       | 5+ Config methods                                                        |

### Candidate chosen: `startupProfiler.ts`

Simplest new 2-node cycle. The entire Config dependency flows through
`flush(config: Config)` → `recordStartupPerformance(config, ...)` →
`getCommonAttributes(config)`. The 4 Config methods actually used are all
return-type-safe:

- `getContentGeneratorConfig()` → used as `?.authType` (string)
- `getExperiments()` → used as `?.experimentIds` (string[])
- `getSessionId()` → string
- `isInteractive()` → boolean

All 4 can be expressed as inline structural types in a zero-import leaf.

### Cycle to break

`config/config.ts → telemetry/startupProfiler.ts` (config.ts calls
`startupProfiler.start()`) and `telemetry/startupProfiler.ts → config/config.ts`
(startupProfiler.ts imports `type { Config }` for the `flush()` parameter).

Breaking the `startupProfiler.ts → config.ts` edge eliminates the 2-node cycle.

### Fix plan

1. Create `packages/core/src/telemetry/startup-telemetry-config.ts` as a
   **zero-import leaf** with:

   ```typescript
   export interface StartupTelemetryConfig {
     getContentGeneratorConfig(): { authType?: string } | undefined;
     getExperiments(): { experimentIds?: string[] } | undefined;
     getSessionId(): string;
     isInteractive(): boolean;
   }
   ```

2. In `startupProfiler.ts`:
   - Replace `import type { Config } from '../config/config.js'` with
     `import type { StartupTelemetryConfig } from './startup-telemetry-config.js'`
   - Change `flush(config: Config)` → `flush(config: StartupTelemetryConfig)`
   - `recordStartupPerformance(config, ...)` in `metrics.ts` still takes
     `Config`, so use a type assertion with an eslint-disable directive (same
     pattern as ls.ts/read-file.ts in the previous ToolConfig slice):
     ```typescript
     // eslint-disable-next-line @typescript-eslint/no-unsafe-type-assertion
     const metricsCfg = config as unknown as Parameters<
       typeof recordStartupPerformance
     >[0];
     recordStartupPerformance(metricsCfg, measure.duration, {
       phase: phase.name,
       details,
     });
     ```

3. Verify `StartupTelemetryConfig` is zero-cycles: live madge check returns
   `matchingCycles: []`.

4. Verify `Config` still satisfies `StartupTelemetryConfig` structurally — no
   compile error in `config.ts` call sites.

## Validation

- validated for current StartupTelemetryConfig extraction slice:
  - focused test:
    `npm --workspace @google/gemini-cli-core exec -- vitest run src/telemetry/startupProfiler.test.ts --coverage.enabled=false`
    exited 0; 25 tests passed.
  - touched package build: `npm run build -w @google/gemini-cli-core` exited 0.
  - targeted eslint: `npm --workspace @google/gemini-cli-core run lint`
    exited 0.
  - circular advisory: `npm run autoresearch:eval:circular` exited 1 with
    `86 new cycles beyond baseline`.
  - helper-name circular evidence for `startup-telemetry-config.ts`: live madge
    helper check returned
    `{"target":"telemetry/startup-telemetry-config.ts","cycleCount":123,"matchingCycles":[]}`.
  - target-cycle circular zero-match evidence for
    `config/config.ts + telemetry/startupProfiler.ts`: live madge target check
    returned
    `{"target":"config/config.ts + telemetry/startupProfiler.ts","cycleCount":123,"matchingCycles":[]}`.

## What Changed

- Created `packages/core/src/telemetry/startup-telemetry-config.ts` with
  `StartupTelemetryConfig` interface.
- Updated `packages/core/src/telemetry/startupProfiler.ts` to use
  `StartupTelemetryConfig` instead of `Config` in `flush()`.
- Added type assertions in `startupProfiler.ts` for `recordStartupPerformance`
  and `logStartupStats` calls to satisfy their current `Config` parameter types.
- Updated `packages/core/src/telemetry/startupProfiler.test.ts` to use the new
  interface.

## Outcome

- Eliminated the `startupProfiler.ts ↔ config.ts` 2-node cycle.
- Total new cycles beyond baseline decreased from 87 to 86.

## Open Issues

- `recordStartupPerformance` and `logStartupStats` still type their `config`
  parameter as concrete `Config`. This slice keeps the needed assertions local
  in `startupProfiler.ts`; a future telemetry-config contract can remove those
  casts by narrowing the downstream APIs directly.

## Next Step

- commit the active product repair slice, then rerank the next circular-debt
  candidate.
