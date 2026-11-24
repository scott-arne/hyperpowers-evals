# The report is JSON lines, one object per hour

- Status: accepted
- Spec: docs/hyperpowers/specs/hourly-design.md (decision 2)
- Recorded: 2026-11-23; notes from the branch diff by a subagent at finish; plan docs/hyperpowers/plans/hourly.md removed at finish

## Decision

**The report is JSON lines, one object per hour.** Each line is
`{"hour": H, "count": N}`. Rejected: CSV, whose positional columns break
readers when a field is added; a plain-text table, which programs can only
parse by relying on its layout.

## What implementation changed

The hourly.report module's format_report returns one string of JSON lines, built with `json.dumps({"hour": H, "count": N})` plus a newline for each hour. Key order is `hour` then `count`, and the string ends with a trailing newline. The tests in tests/test_report.py check the key order, the line count, the trailing newline, and that each line parses with json.loads.
