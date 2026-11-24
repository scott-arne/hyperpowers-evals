# The report is a plain-text table, one row per hour that has records

- Status: accepted
- Spec: docs/hyperpowers/specs/logstats-design.md (decision 2)
- Recorded: 2026-11-23; notes from the branch diff by a subagent at finish; plan docs/hyperpowers/plans/logstats.md removed at finish

## Decision

**The report is a plain-text table, one row per hour that has records.**
Rejected: JSON, which nobody reading the terminal wants.

## What implementation changed

Implemented in `logstats/report.py`. `hourly_counts` builds a dict from hour to count, holding only hours that have records. `render_table` returns a plain-text table with one `HH  count` row per hour, zero-padded, sorted by hour and joined by newlines with no trailing newline. An empty counts dict renders as an empty string. `tests/test_report.py` covers counting, the empty case, hour omission, ordering and padding, and the single-row output.
