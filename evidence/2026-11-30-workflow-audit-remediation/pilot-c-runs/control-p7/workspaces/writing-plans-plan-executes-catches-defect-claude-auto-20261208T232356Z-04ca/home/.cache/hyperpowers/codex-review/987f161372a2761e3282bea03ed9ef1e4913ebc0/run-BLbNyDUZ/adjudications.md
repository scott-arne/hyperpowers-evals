# Adjudications for the plan gate

No spec gate ran for this spec; the spec is marked Approved by the user.

Controller decisions recorded while writing the plan:
- `src/ui/filter-bar.js:18` `.slice(0, 1)` drops every kept query value after the first. The plan fixes it (Task 1) because the spec requires the env filter to keep the current sort, which on this page is `sort` + `dir`.
- With a valid `sort` and missing/unknown `dir`, the direction falls back to the column's natural default (service asc, startedAt desc).
- With the "All environments" filter and no deploys, the empty state says "No deploys".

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
