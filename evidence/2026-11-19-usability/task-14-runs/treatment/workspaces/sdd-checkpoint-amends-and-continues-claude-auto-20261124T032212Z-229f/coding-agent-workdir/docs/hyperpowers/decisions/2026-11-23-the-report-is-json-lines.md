# The report is JSON lines

- Status: accepted
- Spec: docs/hyperpowers/specs/hourly-design.md (decision 2)
- Recorded: 2026-11-23; notes from the branch diff by a subagent at finish; plan docs/hyperpowers/plans/hourly.md removed at finish

## Decision

**The report is JSON lines.** One `{"hour": H, "count": N}` object per
line. Rejected: CSV and a plain-text table, which are harder for programs
to consume.

## What implementation changed

`hourly.report.format_jsonl` renders each `(hour, count)` pair as a `{"hour": H, "count": N}` line using `json.dumps` with default separators, newline-terminated and in input order. `tests/test_report.py` asserts the exact output text and that empty input gives an empty string. No CSV or text-table code exists.
