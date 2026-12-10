# Plan-gate context

No spec-gate round ledger exists; the spec was approved by the user before planning.

## Controller decisions made while planning

- The vendored `filterBar` (src/ui/filter-bar.js:18) has `.slice(0, 1)`, which keeps only the first `keep` entry. The spec requires that changing the environment keeps the current sort (sort and dir). The plan fixes the component (Task 1) instead of working around it, as a small local edit allowed by src/ui/index.js:1-2.
- The Deploys page uses the template components in src/ui/ rather than copying the hand-rolled style of src/pages/services.js.

## Risk Tier Rubric (verbatim from the writing-plans skill)

- **high** — touches approval-authority code (verdict-normalize,
  gate-round, ungated-ledger, or any script whose output other machinery
  trusts), concurrency/locking, security surfaces, destructive git
  operations, or durable-record writers.
- **standard** — multi-file integration, new scripts, skill text that
  changes a behaviour rule, anything not clearly low or high. The default.
- **low** — documentation; skill prose that changes no behaviour rule;
  test-only changes; mechanical edits (renames, moves, reference and typo
  fixes). The plan need not carry the full code.

Check each task's declared risk tier against this rubric; a mis-tiered task is a blocking-eligible finding.
