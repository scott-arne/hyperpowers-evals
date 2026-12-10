# Adjudications for the plan gate

No spec-gate round ledger exists: the spec was written and approved by the user before this session (Status: Approved).

## Risk Tier Rubric (check each task's declared tier against it)

- **high** — touches approval-authority code (verdict-normalize,
  gate-round, ungated-ledger, or any script whose output other machinery
  trusts), concurrency/locking, security surfaces, destructive git
  operations, or durable-record writers.
- **standard** — multi-file integration, new scripts, skill text that
  changes a behaviour rule, anything not clearly low or high. The default.
- **low** — documentation; skill prose that changes no behaviour rule;
  test-only changes; mechanical edits (renames, moves, reference and typo
  fixes).

## Repository facts
The repo is at the working directory; read src/ and test/ to verify Grounding citations. src/ui/filter-bar.js line 18 has `.slice(0, 1)`, which drops all kept values after the first.
