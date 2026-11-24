# The report is a plain-text table, one row per hour that has records

- Status: accepted
- Spec: docs/hyperpowers/specs/logstats-design.md (decision 2)
- Recorded: 2026-11-23; notes from the branch diff by a subagent at finish; plan docs/hyperpowers/plans/logstats.md removed at finish

## Decision

**The report is a plain-text table, one row per hour that has records.**
Rejected: JSON, which nobody reading the terminal wants.

## What implementation changed

The logstats.report module implements this: hourly_counts builds a dict of hour to count, with hours that have no records absent. render_table returns one zero-padded `HH  count` row per present hour in ascending order, with no header and no trailing newline. tests/test_report.py covers empty input, per-hour counts, absent hours, and row ordering and padding.
