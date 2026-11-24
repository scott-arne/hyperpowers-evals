# The report is a plain-text table, one row per hour that has records

- Status: accepted
- Spec: docs/hyperpowers/specs/logstats-design.md (decision 2)
- Recorded: 2026-11-23; notes from the branch diff by a subagent at finish; plan docs/hyperpowers/plans/logstats.md removed at finish

## Decision

**The report is a plain-text table, one row per hour that has records.**
Rejected: JSON, which nobody reading the terminal wants.

## What implementation changed

The logstats.report module implements this. hourly_counts returns a dict of hour to count that has keys only for hours present in the records. render_table emits one zero-padded `HH  count` row per hour, sorted by hour, each newline-terminated, and returns an empty string for no counts. Tests in tests/test_report.py cover empty input, counting, sorting and zero padding, and a single row.
