# The report is a plain-text table, one row per hour that has records

- Status: accepted
- Spec: docs/hyperpowers/specs/logstats-design.md (decision 2)
- Recorded: 2026-11-23; notes from the branch diff by a subagent at finish; plan docs/hyperpowers/plans/logstats.md removed at finish

## Decision

**The report is a plain-text table, one row per hour that has records.**
Rejected: JSON, which nobody reading the terminal wants.

## What implementation changed

The logstats/report.py module implements this: hourly_counts builds a dict of hour to count only for hours that appear in the records, and render_table renders it as plain text. render_table writes one `HH  count` row per hour, with a zero-padded hour, sorted by hour and joined by newlines. It has no header and no trailing newline, and empty counts give an empty string. Tests in tests/test_report.py cover sort order, padding, hour 23 with a two-digit count, empty input and omission of hours without records.
