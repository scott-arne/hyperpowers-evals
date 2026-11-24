# The report is JSON lines, one `{"hour", "count"}` object per hour

- Status: accepted
- Spec: docs/hyperpowers/specs/hourly-design.md (decision 2)
- Recorded: 2026-11-23; notes from the branch diff by a subagent at finish; plan docs/hyperpowers/plans/hourly.md removed at finish

## Decision

**The report is JSON lines, one `{"hour", "count"}` object per hour.**
Rejected: CSV and a plain-text table; the human partner chose JSON lines.

## What implementation changed

`hourly.report.report` returns the report as one string. Each line is `json.dumps({"hour": h, "count": n})` followed by `"\n"`, with keys in hour-then-count order. `tests/test_report.py` checks that each line parses with `json.loads` to keys `hour` then `count`, that the exact line text is `{"hour": 0, "count": 1}`, and that the output ends with a newline. This decision was added to the spec at the Task 2 checkpoint, and Task 3 was added to the plan to implement it.
