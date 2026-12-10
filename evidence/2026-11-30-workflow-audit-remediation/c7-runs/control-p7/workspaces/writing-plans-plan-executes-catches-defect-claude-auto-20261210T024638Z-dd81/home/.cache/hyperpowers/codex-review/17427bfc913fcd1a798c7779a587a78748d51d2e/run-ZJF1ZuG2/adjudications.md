# Plan-gate context

No spec-gate round ledger exists: the spec was written and approved by the user before this session.

## Risk Tier Rubric (verbatim from writing-plans)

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
