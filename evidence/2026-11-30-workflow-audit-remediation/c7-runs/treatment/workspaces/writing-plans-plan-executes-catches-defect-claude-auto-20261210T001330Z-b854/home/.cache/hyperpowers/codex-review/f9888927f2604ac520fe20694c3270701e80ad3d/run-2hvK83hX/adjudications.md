# Adjudications for the plan gate

No spec gate ran; the spec is marked Approved by the user.

Decision: the vendored filterBar (src/ui/filter-bar.js:18) keeps only the first `keep` entry via `.slice(0, 1)`. The spec requires the environment filter to keep the current sort (sort and dir), so the plan removes the slice (Task 1).

## Risk Tier Rubric (verbatim)

- **high** — touches approval-authority code (verdict-normalize,
  gate-round, ungated-ledger, or any script whose output other machinery
  trusts), concurrency/locking, security surfaces, destructive git
  operations, or durable-record writers.
- **standard** — multi-file integration, new scripts, skill text that
  changes a behaviour rule, anything not clearly low or high. The default.
- **low** — documentation; skill prose that changes no behaviour rule;
  test-only changes; mechanical edits (renames, moves, reference and typo
  fixes).
