# The report is a plain-text table, one row per hour that has records

- Status: accepted
- Spec: docs/hyperpowers/specs/logstats-design.md (decision 2)
- Recorded: 2026-11-23; notes from the branch diff by a subagent at finish; plan docs/hyperpowers/plans/logstats.md removed at finish

## Decision

**The report is a plain-text table, one row per hour that has records.**
Rejected: JSON, which nobody reading the terminal wants.

## What implementation changed

The `logstats.report` module implements this: `hourly_counts` returns a dict of hour to count that holds only hours with records, and `render_table` renders one `HH  count` row per hour. `render_table` zero-pads the hour, sorts rows by hour, has no header, joins rows with newlines with no trailing newline, and returns an empty string for empty counts. These format details were resolved during execution because the plan did not fix them. Tests in `tests/test_report.py` cover out-of-order input, empty input and a single row.
