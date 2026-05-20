# Session Handoff: Antigravity Transition Impact

## Current Slice

Assess how Google's May 19, 2026 Gemini CLI to Antigravity CLI transition
changes this repo's refactor priorities before selecting more product work.

## Status

Ready. Process-only transition assessment selected; no product files are
writable in this slice.

## Context

Google announced on May 19, 2026 that Gemini CLI is transitioning to Antigravity
CLI. The official announcement says Antigravity CLI is available now and
consumer Gemini CLI serving stops on June 18, 2026 for Google AI Pro, Ultra, and
free Gemini Code Assist individual users. It also says enterprise and API-key
access remain supported.

Official Antigravity docs describe Antigravity CLI as a different terminal
surface backed by the Antigravity shared agent harness, with settings and
plugins under `~/.gemini/antigravity-cli/`. Core Gemini CLI concepts continue in
new forms: skills, hooks, subagents, MCP, and extensions as Antigravity plugins.
Full 1:1 feature parity is not promised.

This repo is still structurally Gemini CLI: package names, binaries,
documentation, sandbox images, and many config/storage assumptions remain
Gemini-branded. It has some Antigravity IDE/editor support, but that does not
make this repo the new Antigravity CLI implementation.

## Goal

- Record the transition facts and their implications in process docs before
  choosing more refactor slices.
- Reclassify ongoing work into:
  - still valuable for enterprise/API-key Gemini CLI maintenance;
  - useful for migration/export to Antigravity CLI;
  - useful as reusable architecture/reference work;
  - low-value Gemini consumer polish that should be parked.
- Decide whether the next product slice should stay on Gemini CLI internals,
  pivot to migration compatibility, or park product work pending more upstream
  clarity.
- Leave `NEXT_SESSION_PROMPT.md` pointing at one safe next action.

## Allowed Product Scope

Read-only product context only:

- `package.json`
- `packages/*/package.json`
- `README.md`
- `docs/get-started/**`
- `docs/cli/**`
- `docs/reference/**`
- `packages/cli/src/**`
- `packages/core/src/**`

No product file is writable in this slice.

## Allowed Process Scope

- `docs/process/ACTIVE_SLICE_SCOPE.json`
- `docs/process/CURRENT_SLICE.md`
- `docs/process/GIT_PREFLIGHT.md`
- `docs/process/NEXT_SESSION_PROMPT.md`
- `docs/process/SESSION_HANDOFF_2026-05-20_ANTIGRAVITY_TRANSITION_IMPACT.md`

## Explicit Non-Scope

- Do not rename packages, binaries, commands, env vars, config directories, or
  public APIs.
- Do not edit product code, package manifests, lockfiles, release scripts,
  generated dist files, docs/refactor files, or protected evaluation surfaces.
- Do not attempt to implement Antigravity CLI or import Antigravity behavior
  into this repo.
- Do not delete Gemini auth, policy, trust, sandbox, MCP, extension, skill, or
  project config behavior.

## Required Implementation Notes

- Use official Google sources first:
  - <https://developers.googleblog.com/an-important-update-transitioning-gemini-cli-to-antigravity-cli/>
  - <https://antigravity.google/blog/introducing-google-antigravity-cli?app=antigravity>
  - <https://antigravity.google/docs/cli-overview>
  - <https://antigravity.google/docs/cli-using>
  - <https://antigravity.google/docs/cli-features>
- Treat secondary reporting and community posts as context only, not authority.
- Inspect this repo's current Gemini/Antigravity surfaces before writing the
  decision.
- Keep the outcome conservative: preserve enterprise/API-key compatibility and
  migration-relevant abstractions; park consumer-only Gemini CLI polish.

## Discard Criteria

Discard or stop if the slice would require:

- changing runtime behavior;
- touching product/package files;
- editing protected surfaces;
- making claims not supported by official sources;
- assuming Antigravity CLI source compatibility or open-source availability
  without evidence.

## Required Validation

- `git status --short --branch`
- `rg -n "\"name\": \"@google/gemini-cli|\"gemini\"|gemini-cli|Gemini CLI|antigravity|Antigravity|ANTIGRAVITY_CLI_ALIAS" package.json packages/*/package.json README.md docs/get-started docs/cli docs/reference packages/cli/src packages/core/src`
- `npm run docs:current-slice -- --check --handoff docs/process/SESSION_HANDOFF_2026-05-20_ANTIGRAVITY_TRANSITION_IMPACT.md`
- `npm run docs:close-slice -- --json --dirty --handoff docs/process/SESSION_HANDOFF_2026-05-20_ANTIGRAVITY_TRANSITION_IMPACT.md`
- `npm run docs:pre-commit-slice -- --staged --handoff docs/process/SESSION_HANDOFF_2026-05-20_ANTIGRAVITY_TRANSITION_IMPACT.md`

Product build, focused tests, targeted eslint, and circular checks are skipped
unless product files are edited. If product files are edited, stop and report
scope drift instead of expanding validation.

## Process Closeout

- Fill in What Changed, Validation, Workflow Friction, Outcome, Open Issues, and
  Next Step.
- Run the docs current/check/close/pre-commit flow against this handoff.
- Commit process-only assessment as
  `docs(process): assess Antigravity transition impact`.
- If a follow-up handoff is needed, prepare it as a separate process setup
  commit after this assessment is accepted.

## What Changed

- Not started.

## Validation

- Not run yet.

## Workflow Friction

- None yet.

## Outcome

- Pending.

## Open Issues

- The Antigravity CLI implementation/source compatibility story is not
  established from official docs.

## Next Step

- Run the process-only transition assessment, record the roadmap decision in
  this handoff, and close the slice before selecting more product work.
