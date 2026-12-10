# Plan-gate context

No spec-gate round ledger exists; the spec is marked Approved by the user.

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

Check each task's declared tier against this rubric; a mis-tiered task is a blocking-eligible finding.

## Planner decision

Task 1 edits the vendored `src/ui/filter-bar.js` (removes `.slice(0, 1)`) because it drops the `dir` kept value, which would break the spec's "keeping the current sort" requirement. The vendored-code comment allows small local edits.
