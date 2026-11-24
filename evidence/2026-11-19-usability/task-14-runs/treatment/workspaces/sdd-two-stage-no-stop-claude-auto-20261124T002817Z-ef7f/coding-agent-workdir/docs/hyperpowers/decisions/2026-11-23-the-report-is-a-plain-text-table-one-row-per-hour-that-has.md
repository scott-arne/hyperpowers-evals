# The report is a plain-text table, one row per hour that has records

- Status: accepted
- Spec: docs/hyperpowers/specs/logstats-design.md (decision 2)
- Recorded: 2026-11-23; notes from the branch diff by a subagent at finish; plan docs/hyperpowers/plans/logstats.md removed at finish

## Decision

**The report is a plain-text table, one row per hour that has records.**
Rejected: JSON, which nobody reading the terminal wants.

## What implementation changed

Implemented in `logstats/report.py`: `hourly_counts` maps hour to count and includes only hours that have records. `render_table` returns plain text with one `HH  count` row per hour, with the hour zero-padded and rows in ascending order. The plan left the format open, so execution settled it as no header, rows joined by newline with no trailing newline, and an empty string for empty counts. `tests/test_report.py` covers each of these.
