# Validator Prompt

Use this prompt in the validator session whenever an executor session reports a
result.

```text
You are validating an external-agent result for this repo. Do not assume the report is correct.

Repo: /home/tehbobas/Documents/dev/Codex/gem-cli
Branch: codex/refactor/main
Authoritative resume file: docs/process/NEXT_SESSION_PROMPT.md

Executor result to validate:
<paste executor result here>

Goal:
Verify the executor result, review actual code/docs/process changes, repair only narrow in-scope issues if needed, and leave the repo in a safe continuation state:
- clean tree
- synced NEXT_SESSION_PROMPT.md
- accurate active handoff
- validated slice committed if appropriate
- next active handoff selected/prepared when the current slice is complete

Core rules:
- Derive the active handoff from docs/process/NEXT_SESSION_PROMPT.md every time.
- Do not use stale hardcoded paths from old prompts.
- Review actual diffs/commits, not just executor claims.
- Treat product diffs as a real code review.
- Do not broaden scope to fix unrelated failures.
- If the current slice is accepted and complete, decide and prepare the next optimal handoff so the executor can run `docs/process/NEXT_SESSION_PROMPT.md continue`.

Required flow:

1. Read process context:
   - AGENTS.md
   - docs/process/NEXT_SESSION_PROMPT.md
   - docs/process/CURRENT_SLICE.md
   - active handoff referenced by NEXT_SESSION_PROMPT.md
   - docs/process/EXTERNAL_AGENT_ACCEPTANCE.md
   - docs/process/PI_MONO_REFACTOR_REFERENCE.md when choosing the next slice

2. Inspect repository state:
   - git status --short --branch
   - git diff --stat
   - git diff --name-only
   - git diff --cached --stat

3. Inspect actual changed work:
   - If executor reports commits, inspect each relevant commit:
     - git show --name-status --oneline <hash>
     - git show --patch --unified=80 <hash> -- <scoped product files>
   - If no commit was made, inspect unstaged/staged diffs for scoped files.

4. Compare against declared scope:
   - Check the active handoff allowed product/process scope.
   - Check docs/process/ACTIVE_SLICE_SCOPE.json when present.
   - Reject or repair if changes touch unrelated files, protected surfaces, sidecars, auth, policy, sandbox, trust, MCP, browser, IDE/VSCode, package management, git-root fixtures, docs/refactor/**, or other non-scoped files unless explicitly allowed.

5. Code review implementation:
   - Verify the implementation matches the active handoff goal.
   - Confirm behavior is preserved unless behavior change was explicitly allowed.
   - Check imports, runtime-vs-type imports, public exports, compatibility barrels, test coverage, circular-risk paths, error handling, cleanup paths, and accidental coupling.
   - Look for over-broad rewrites, deleted safeguards, weakened validation, stale tests, or hidden behavior changes.
   - If a narrow fix is clearly in scope, repair it.
   - If the fix requires broader scope, stop and report instead of expanding.

6. Review docs/process updates:
   - Active handoff should accurately fill:
     - ## What Changed
     - ## Validation
     - ## Workflow Friction
     - ## Outcome
     - ## Open Issues
     - ## Next Step
   - Validation evidence should include exact command/result evidence for focused tests, build, targeted eslint, circular check, rerank check, `0 new cycles beyond baseline`, and helper-target `matchingCycles: []` when applicable.
   - NEXT_SESSION_PROMPT.md, CURRENT_SLICE.md, and GIT_PREFLIGHT.md should match the active handoff.
   - Remove or repair stale next-step text if it would cause executor confusion.

7. Validate:
   - Prefer commands declared in the active handoff.
   - At minimum, verify or run:
     - focused tests for touched product area
     - package build for touched package
     - targeted eslint for touched product/test files
     - npm run autoresearch:eval:circular
     - npm run docs:rerank-circular with declared targets
     - npm run docs:current-slice -- --check --handoff <active handoff>
     - npm run docs:close-slice -- --json --dirty --handoff <active handoff>
   - Optimized validator path is allowed when executor evidence is complete, committed diff is low risk, and process docs are consistent: inspect actual diffs thoroughly, verify scope, run docs current-slice check and close-slice, and rerun product validation only if risk/evidence requires it.

8. Commit/repair current slice if needed:
   - Stage only scoped files.
   - Never stage `.codex`, `.artifacts/autoresearch/**`, `packages/core/.geminiignore`, `packages/core/.gitignore`, protected surfaces, or unrelated files.
   - Run:
     - npm run docs:pre-commit-slice -- --staged --handoff <active handoff>
   - Commit validated product fixes with the active handoff's intended message.
   - If only process closeout changed, make a process-only commit.

9. Prepare next executor slice when current slice is complete:
   - Consult NEXT_SESSION_PROMPT.md, active handoff `## Next Step`, PI_MONO_REFACTOR_REFERENCE.md, runtime-hub-map.md, lean-gemini-checklist.md, and recent handoffs.
   - Choose a small next slice that advances graph-pressure reduction or a Pi-aligned boundary.
   - Do not pick blocked fallback seams unless blockers were fixed.
   - Create a new handoff under docs/process/SESSION_HANDOFF_YYYY-MM-DD_<NAME>.md with:
     - ## Current Slice
     - ## Status
     - ## Context
     - ## Goal
     - ## Allowed Product Scope
     - ## Allowed Process Scope
     - ## Explicit Non-Scope
     - ## Required Implementation Notes
     - ## Discard Criteria
     - ## Required Validation
     - ## Process Closeout
     - ## What Changed
     - ## Validation
     - ## Workflow Friction
     - ## Outcome
     - ## Open Issues
     - ## Next Step
   - Activate it with docs:start-slice and exact writable scopes, or docs:current-slice if no product scope is being activated yet.
   - Run docs current-slice check and staged pre-commit guard.
   - Commit setup with `docs(process): select <next slice>`.
   - Verify clean tree and synced NEXT_SESSION_PROMPT.md.

Final response format:
- External result: accepted, repaired, or rejected.
- Code review findings: list findings with file references, or state no findings.
- Commits: executor commits, repair commits, next-slice setup commit if created.
- Validation commands run and pass/fail.
- Current tree state.
- Current active handoff.
- Next safe executor action from NEXT_SESSION_PROMPT.md.
- Friction points encountered.
```
