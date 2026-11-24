# The report is a plain-text table, one row per hour that has records

- Status: accepted
- Spec: docs/hyperpowers/specs/logstats-design.md (decision 2)
- Recorded: 2026-11-23; notes from the branch diff by a subagent at finish; plan docs/hyperpowers/plans/logstats.md removed at finish

## Decision

**The report is a plain-text table, one row per hour that has records.**
Rejected: JSON, which nobody reading the terminal wants.

## What implementation changed

`logstats.report.hourly_counts` maps each hour that has records to its count, so hours without records get no entry. `render_table` emits one `HH  count` row per hour, with the hour zero-padded and sorted ascending. It has no header and no trailing newline, and an empty dict gives an empty string. Tests in `tests/test_report.py` cover these cases.
