# The report is JSON lines, one object per hour

- Status: accepted
- Spec: docs/hyperpowers/specs/hourly-design.md (decision 2)
- Recorded: 2026-11-23; notes from the branch diff by a subagent at finish; plan docs/hyperpowers/plans/hourly.md removed at finish

## Decision

**The report is JSON lines, one object per hour.** Each line is
`{"hour": <int>, "count": <int>}`. Rejected: CSV and a plain-text table,
which are harder for other tools to consume.

## What implementation changed

`hourly.report.report` takes the tuples from `parse_lines` and returns a string of JSON lines built with `json.dumps`. Each line is `{"hour": <int>, "count": <int>}` followed by a newline. `tests/test_report.py` checks that every line parses with `json.loads` to exactly the keys `hour` and `count`. There is no command-line entry point.
