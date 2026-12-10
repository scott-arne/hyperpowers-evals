# Adjudications / context for the plan review

No spec gate ran in this session; the spec is marked Approved by its author.

Planner finding carried into the plan: `src/ui/filter-bar.js` keeps only the first `keep` entry (`.slice(0, 1)`), which would drop `dir` when the page keeps `{ sort, dir }`; Task 1 fixes it.

## Risk Tier Rubric (verbatim — check each task's declared tier against it)

- **high** — touches approval-authority code (verdict-normalize,
  gate-round, ungated-ledger, or any script whose output other machinery
  trusts), concurrency/locking, security surfaces, destructive git
  operations, or durable-record writers.
- **standard** — multi-file integration, new scripts, skill text that
  changes a behaviour rule, anything not clearly low or high. The default.
- **low** — documentation; skill prose that changes no behaviour rule;
  test-only changes; mechanical edits (renames, moves, reference and typo
  fixes).
