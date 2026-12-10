# Plan-gate context

No spec gate ran for this spec (it arrived Approved from the user), so there is no spec-gate ledger.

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

## Planner notes
- src/ui/filter-bar.js `.slice(0, 1)` drops every kept value after the first; Task 1 fixes it because the spec requires the env filter to keep both sort and dir.
- Plan-level decisions where the spec is silent are listed in the plan's "Decisions made in this plan" section.
