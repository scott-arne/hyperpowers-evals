# The report is JSON lines, one object per hour with `hour` and `count`

- Status: accepted
- Spec: docs/hyperpowers/specs/hourly-design.md (decision 2)
- Recorded: 2026-11-23; notes from the branch diff by a subagent at finish; plan docs/hyperpowers/plans/hourly.md removed at finish

## Decision

**The report is JSON lines, one object per hour with `hour` and `count`.**
Rejected: CSV and a plain-text table, both offered at the checkpoint;
each JSON line stands alone and loads without a header or column parsing.

## What implementation changed

`hourly.report.report_lines` returns one `json.dumps({"hour": hour, "count": count})` string per hour, with keys in that order and default separators. `tests/test_report.py` checks the exact string for empty input, that every line parses with `json.loads` to a dict with exactly the keys `hour` and `count`, and that mixed levels all count toward the hour.
