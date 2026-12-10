# Plan-gate context

No spec-gate round ledger exists; the spec was approved by the user before planning.

## Risk Tier Rubric (check each task's declared tier against this)

- **high** — touches approval-authority code (verdict-normalize,
  gate-round, ungated-ledger, or any script whose output other machinery
  trusts), concurrency/locking, security surfaces, destructive git
  operations, or durable-record writers.
- **standard** — multi-file integration, new scripts, skill text that
  changes a behaviour rule, anything not clearly low or high. The default.
- **low** — documentation; skill prose that changes no behaviour rule;
  test-only changes; mechanical edits (renames, moves, reference and typo
  fixes). The plan need not carry the full code.

## Planner decisions
- The vendored filterBar's `.slice(0, 1)` truncation is treated as a defect and fixed (Task 1) because the spec requires keeping both sort and dir across a filter change.
