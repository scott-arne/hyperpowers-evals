# Adjudications

No spec-gate ledger exists; the spec is marked Approved by the user.

## Risk Tier Rubric (check each task's declared tier against this)

- **high** — touches approval-authority code (verdict-normalize,
  gate-round, ungated-ledger, or any script whose output other machinery
  trusts), concurrency/locking, security surfaces, destructive git
  operations, or durable-record writers.
- **standard** — multi-file integration, new scripts, skill text that
  changes a behaviour rule, anything not clearly low or high. The default.
- **low** — documentation; skill prose that changes no behaviour rule;
  test-only changes; mechanical edits (renames, moves, reference and typo
  fixes).

## Planner decisions where the spec is silent
- `?sort=` values are `service` and `startedAt`; `?dir=` is `asc|desc`; default dir per sort (startedAt→desc, service→asc).
- Durations over an hour stay in minutes ("81m 40s"); an empty snapshot under "All environments" says "No deploys".
- The vendored filterBar's `.slice(0, 1)` is removed (one-line template edit) so `dir` survives a filter change.
