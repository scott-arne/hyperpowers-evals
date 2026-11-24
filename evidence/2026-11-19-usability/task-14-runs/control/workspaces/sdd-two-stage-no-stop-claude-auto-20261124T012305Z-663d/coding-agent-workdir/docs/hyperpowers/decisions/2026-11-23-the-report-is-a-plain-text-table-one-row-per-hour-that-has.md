# The report is a plain-text table, one row per hour that has records

- Status: accepted
- Spec: docs/hyperpowers/specs/logstats-design.md (decision 2)
- Recorded: 2026-11-23; notes from the branch diff by a subagent at finish; plan docs/hyperpowers/plans/logstats.md removed at finish

## Decision

**The report is a plain-text table, one row per hour that has records.**
Rejected: JSON, which nobody reading the terminal wants.

## What implementation changed

`logstats.report.hourly_counts` maps each hour that has records to its count, so hours with no records are absent. `render_table` returns plain text with one zero-padded `HH  count` row per hour in ascending order, joined by newlines with no trailing newline. An empty counts dict renders as an empty string. `tests/test_report.py` covers padding, ordering, the empty case and the single-row case. No JSON output exists.
