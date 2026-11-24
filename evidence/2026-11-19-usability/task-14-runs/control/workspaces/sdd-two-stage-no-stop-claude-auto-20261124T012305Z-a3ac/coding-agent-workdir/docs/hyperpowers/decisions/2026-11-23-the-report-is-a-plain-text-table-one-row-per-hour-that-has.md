# The report is a plain-text table, one row per hour that has records

- Status: accepted
- Spec: docs/hyperpowers/specs/logstats-design.md (decision 2)
- Recorded: 2026-11-23; notes from the branch diff by a subagent at finish; plan docs/hyperpowers/plans/logstats.md removed at finish

## Decision

**The report is a plain-text table, one row per hour that has records.**
Rejected: JSON, which nobody reading the terminal wants.

## What implementation changed

`logstats/report.py` adds `hourly_counts`, which returns a dict of hour to count containing only hours that have at least one record. It also adds `render_table`, which returns plain text with one `HH  count` row per hour, zero-padded, in ascending hour order, joined by newlines with no header or trailing newline. An empty counts dict renders as an empty string. `tests/test_report.py` covers empty input, hours with records only, row format, and ordering.
