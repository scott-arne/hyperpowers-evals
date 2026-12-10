# Adjudications

No spec-gate round ledger exists: the spec was approved by the user before planning (Status: Approved).
The plan's "Decisions this plan makes where the spec is silent" section lists choices the planner made; review them.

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
