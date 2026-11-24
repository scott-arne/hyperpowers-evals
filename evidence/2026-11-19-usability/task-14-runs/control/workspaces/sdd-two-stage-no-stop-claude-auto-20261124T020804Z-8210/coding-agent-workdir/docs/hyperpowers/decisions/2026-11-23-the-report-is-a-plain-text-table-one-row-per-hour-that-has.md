# The report is a plain-text table, one row per hour that has records

- Status: accepted
- Spec: docs/hyperpowers/specs/logstats-design.md (decision 2)
- Recorded: 2026-11-23; notes from the branch diff by a subagent at finish; plan docs/hyperpowers/plans/logstats.md removed at finish

## Decision

**The report is a plain-text table, one row per hour that has records.**
Rejected: JSON, which nobody reading the terminal wants.

## What implementation changed

The report module `logstats/report.py` implements this decision. `hourly_counts` builds a dict from hour to count with keys only for hours that have records. `render_table` returns plain text with one `HH  count` row per hour: zero-padded hour, two spaces, hours in ascending order, rows joined by newlines. An empty counts dict renders as an empty string. `HourlyCountsTests` and `RenderTableTests` cover the absent-hour invariant, the ordering and the padding.
