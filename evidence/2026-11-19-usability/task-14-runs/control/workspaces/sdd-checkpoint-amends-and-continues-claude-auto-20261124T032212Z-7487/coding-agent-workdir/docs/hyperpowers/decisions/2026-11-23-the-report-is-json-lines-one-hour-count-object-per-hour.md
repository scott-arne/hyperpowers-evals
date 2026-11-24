# The report is JSON lines, one `{"hour", "count"}` object per hour

- Status: accepted
- Spec: docs/hyperpowers/specs/hourly-design.md (decision 2)
- Recorded: 2026-11-23; notes from the branch diff by a subagent at finish; plan docs/hyperpowers/plans/hourly.md removed at finish

## Decision

**The report is JSON lines, one `{"hour", "count"}` object per hour.**
Rejected: CSV, whose fixed columns break readers when fields are added,
and a plain-text table, which is fragile for programs to parse.

## What implementation changed

`hourly.report.format_report` returns one `json.dumps({"hour": h, "count": n})` line per hour, each ended with a newline. It does not emit CSV or a text table. `tests/test_report.py` checks that every line parses as JSON with exactly the keys `hour` and `count`, that the hours run in order, and that the example line `{"hour": 9, "count": 2}` appears. It also checks that the output ends with a single newline and no blank line.
