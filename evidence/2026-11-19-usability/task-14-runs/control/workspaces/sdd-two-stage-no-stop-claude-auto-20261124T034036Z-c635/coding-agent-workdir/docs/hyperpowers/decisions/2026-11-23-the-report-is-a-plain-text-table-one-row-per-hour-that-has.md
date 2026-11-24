# The report is a plain-text table, one row per hour that has records

- Status: accepted
- Spec: docs/hyperpowers/specs/logstats-design.md (decision 2)
- Recorded: 2026-11-23; notes from the branch diff by a subagent at finish; plan docs/hyperpowers/plans/logstats.md removed at finish

## Decision

**The report is a plain-text table, one row per hour that has records.**
Rejected: JSON, which nobody reading the terminal wants.

## What implementation changed

The logstats.report module implements this with hourly_counts, which builds a dict of hour to record count containing only hours that have records. render_table returns a plain-text table with one `HH  count` row per hour, in sorted hour order, with the hour zero-padded to two digits. Rows are joined by newlines, and an empty counts dict renders as an empty string. Tests in tests/test_report.py cover counting, sorting and padding, the empty case, and an end-to-end path from parse_file to the table.
