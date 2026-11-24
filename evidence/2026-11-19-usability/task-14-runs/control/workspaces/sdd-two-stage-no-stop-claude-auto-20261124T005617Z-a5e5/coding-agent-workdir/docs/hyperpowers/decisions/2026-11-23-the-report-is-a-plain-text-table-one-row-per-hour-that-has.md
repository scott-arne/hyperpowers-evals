# The report is a plain-text table, one row per hour that has records

- Status: accepted
- Spec: docs/hyperpowers/specs/logstats-design.md (decision 2)
- Recorded: 2026-11-23; notes from the branch diff by a subagent at finish; plan docs/hyperpowers/plans/logstats.md removed at finish

## Decision

**The report is a plain-text table, one row per hour that has records.**
Rejected: JSON, which nobody reading the terminal wants.

## What implementation changed

New `logstats/report.py`: `hourly_counts` builds a dict of hour to count only for hours that appear in the records, so hours without records never get a row. `render_table` emits one zero-padded `HH  count` row per hour, sorted by hour and joined by newlines. `tests/test_report.py` checks the counts, the sorted two-row table and the empty cases.
