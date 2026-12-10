# Adjudications for the plan gate

No spec gate was run for this spec; the spec is marked Approved by the user.

Controller decision: the vendored `filterBar` in src/ui/filter-bar.js drops every kept value after the first (`.slice(0, 1)`). The spec requires the env filter to keep the current sort (both `sort` and `dir`), so the plan fixes the component (Task 1) rather than hand-rolling hidden inputs.

## Risk Tier Rubric (verbatim)

- **high** — touches approval-authority code (verdict-normalize,
  gate-round, ungated-ledger, or any script whose output other machinery
  trusts), concurrency/locking, security surfaces, destructive git
  operations, or durable-record writers.
- **standard** — multi-file integration, new scripts, skill text that
  changes a behaviour rule, anything not clearly low or high. The default.
- **low** — documentation; skill prose that changes no behaviour rule;
  test-only changes; mechanical edits (renames, moves, reference and typo
  fixes). The plan need not carry the full code.

Check each task's declared risk tier against this rubric; a mis-tiered task is blocking-eligible.
