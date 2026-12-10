# Adjudications for the plan gate

No spec-gate round ledger exists: the spec was written and approved by the user before this session (status "Approved" in the spec).

## Planner decision recorded in the plan
- The vendored `filterBar` (src/ui/filter-bar.js:18) carries only the first `keep` value (`.slice(0, 1)`). The spec requires the env filter to keep the current sort (sort and dir), so Task 1 removes the slice before the page is built.

## Risk Tier Rubric (verbatim; check each task's declared tier against it)

- **high** — touches approval-authority code (verdict-normalize,
  gate-round, ungated-ledger, or any script whose output other machinery
  trusts), concurrency/locking, security surfaces, destructive git
  operations, or durable-record writers.
- **standard** — multi-file integration, new scripts, skill text that
  changes a behaviour rule, anything not clearly low or high. The default.
- **low** — documentation; skill prose that changes no behaviour rule;
  test-only changes; mechanical edits (renames, moves, reference and typo
  fixes). The plan need not carry the full code.
