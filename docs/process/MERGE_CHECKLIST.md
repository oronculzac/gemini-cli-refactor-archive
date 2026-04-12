# Merge Checklist

## Branch State

- [ ] branch is clean
- [ ] branch is up to date enough for merge
- [ ] exact commit under review is recorded

## Scope

- [ ] one main concern only
- [ ] no unrelated cleanup mixed in
- [ ] writable scope rules were respected

## Quality

- [ ] focused tests passed
- [ ] validation matched the active lane, or any skipped harness checks were
      documented with rationale
- [ ] required smoke checks passed
- [ ] required policy or trust checks passed
- [ ] broader build or test checks passed when the slice needed them

## Reviewability

- [ ] change is understandable in one pass
- [ ] risky behavior is documented explicitly
- [ ] rollback path is clear

## Artifacts

- [ ] protected evaluation surfaces stayed untouched unless the run explicitly
      owned them
- [ ] handoff notes updated if the work spans sessions
- [ ] manual test notes updated if operator-facing behavior changed
