# The report is JSON lines, one object per hour with `hour` and `count`

- Status: accepted
- Spec: docs/hyperpowers/specs/hourly-design.md (decision 2)
- Recorded: 2026-11-23; notes from the branch diff by a subagent at finish; plan docs/hyperpowers/plans/hourly.md removed at finish

## Decision

**The report is JSON lines, one object per hour with `hour` and `count`.**
Rejected: a plain-text table and CSV; the output is meant for other
programs, and JSON lines can take new fields later without breaking readers.

## What implementation changed

`hourly.report.report_lines` returns one `json.dumps({"hour": h, "count": n})` string per hour, with exactly the keys `hour` and `count`. `tests/test_report.py` checks that each line parses with `json.loads` to a dict with only those keys (`test_each_line_has_exactly_hour_and_count`) and checks the exact line text (`test_exact_line_format`). No CLI or file I/O was added.
