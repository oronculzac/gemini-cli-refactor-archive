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

- validated for current StartupTelemetryConfig preparation slice:
  - focused test: not run; skipped — this commit only records the next slice
    scope, no product code changes.
  - touched package build: not run; skipped — same reason.
  - targeted eslint: not run; skipped — same reason.
  - circular advisory: `npm run autoresearch:eval:circular` exit 1 with 87 new
    cycles beyond baseline.
  - helper-name circular evidence: not yet applicable; no new helper file yet.

## What Changed

- Recorded the StartupTelemetryConfig extraction as the next active slice.
- Previous slice (ToolConfig extraction) committed at `676f3e331`.

## Outcome

- Baseline: 87 new cycles beyond baseline going into this slice.
- Expected: −1 (eliminate the `startupProfiler.ts ↔ config.ts` 2-node cycle).

## Open Issues

- `recordStartupPerformance` in `metrics.ts` still types its `config` param as
  `Config`. The type assertion in step 2 above is the minimal fix; a future
  `MetricsConfig` leaf could clean this up systemically.
- Verify `getExperiments()` return type shape: the actual return type in Config
  may have more fields than `{ experimentIds?: string[] }`. Only the fields used
  in `getCommonAttributes` need to be included in `StartupTelemetryConfig`.

## Next Step

- Create `startup-telemetry-config.ts` leaf, update `startupProfiler.ts`, run
  focused tests (`vitest run src/telemetry/startupProfiler.test.ts`), build,
  eslint, circular eval, and live madge zero-match check.
