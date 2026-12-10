# Adjudications for the plan gate

No spec-gate round ledger exists; the spec was approved by the user (Status: Approved).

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

## Controller decision

The vendored template component src/ui/filter-bar.js has `.slice(0, 1)` that keeps only the first `keep` entry; the spec requires the filter to keep the current sort (sort and dir). The plan fixes it in place (Task 1) as a one-line local edit, consistent with src/ui/index.js's "keep local edits small".
