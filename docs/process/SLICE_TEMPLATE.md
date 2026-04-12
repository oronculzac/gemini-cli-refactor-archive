# Slice Template

## Title

Short slice name:

## Branch

`codex/<slug>`

## Problem

What is coupled, unclear, risky, or too large today?

## Goal

What should be true after this slice lands?

## Success Criteria

-
-
-

## Non-Goals

-
-

## Writable Scope

-

## Validation

- baseline rule:
  - use `harness/run-config.json` when its active lane matches the slice
  - otherwise run touched-package build/tests, add root build when warranted,
    and record skipped harness-only checks with rationale in the handoff
- targeted package checks:
- smoke checks:
- policy or trust checks:

## Notes

- Keep the slice small enough to review in one pass.
- If the change touches auth, sandbox, trust, or config semantics, add a short
  design note first.
