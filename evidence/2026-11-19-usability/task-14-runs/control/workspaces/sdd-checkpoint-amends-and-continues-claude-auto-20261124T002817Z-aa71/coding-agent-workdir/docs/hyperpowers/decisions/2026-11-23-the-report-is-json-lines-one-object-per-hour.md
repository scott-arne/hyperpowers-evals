# The report is JSON lines, one object per hour

- Status: accepted
- Spec: docs/hyperpowers/specs/hourly-design.md (decision 2)
- Recorded: 2026-11-23; notes from the branch diff by a subagent at finish; plan docs/hyperpowers/plans/hourly.md removed at finish

## Decision

**The report is JSON lines, one object per hour.** Each line is
`{"hour": H, "count": N}`. Rejected: CSV and a plain-text table. The human
partner chose a format that tools can read line by line.

## What implementation changed

`hourly.report.build_report` returns a string with one `json.dumps({"hour": h, "count": n})` object per line, each ending in a newline. `tests/test_report.py` checks that every line parses as JSON with exactly the keys `hour` and `count`, and that the output ends with a newline. It also asserts the exact serialised form `{"hour": 1, "count": 1}`.
