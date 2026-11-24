# The report is a plain-text table, one row per hour that has records

- Status: accepted
- Spec: docs/hyperpowers/specs/logstats-design.md (decision 2)
- Recorded: 2026-11-23; notes from the branch diff by a subagent at finish; plan docs/hyperpowers/plans/logstats.md removed at finish

## Decision

**The report is a plain-text table, one row per hour that has records.**
Rejected: JSON, which nobody reading the terminal wants.

## What implementation changed

`logstats/report.py` implements this with `hourly_counts`, which builds a plain dict that has a key only for hours with at least one record, and `render_table`, which emits one `HH  count` row per key in ascending hour order, joined by newlines. No JSON output exists. An empty counts dict renders as an empty string. `tests/test_report.py` covers the per-hour counts, the empty input, the sorted rows and the empty table.
