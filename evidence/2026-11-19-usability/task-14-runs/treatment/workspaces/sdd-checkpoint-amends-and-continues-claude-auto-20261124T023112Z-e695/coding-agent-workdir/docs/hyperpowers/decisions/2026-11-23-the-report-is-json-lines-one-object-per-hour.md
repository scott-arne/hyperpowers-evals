# The report is JSON lines, one object per hour

- Status: accepted
- Spec: docs/hyperpowers/specs/hourly-design.md (decision 2)
- Recorded: 2026-11-23; notes from the branch diff by a subagent at finish; plan docs/hyperpowers/plans/hourly.md removed at finish

## Decision

**The report is JSON lines, one object per hour.** Each line is
`{"hour": h, "count": n}`. Rejected: CSV and a plain-text table, which
are harder for other programs to consume record by record.

## What implementation changed

hourly.report.format_report returns one string of JSON lines, built with json.dumps and its default separators. Each line is `{"hour": h, "count": n}` with the keys in that order, and each ends in a newline. tests/test_report.py checks exact line text, ordering, and counting across levels. test_parse_into_format_report feeds parse_lines output into format_report.
