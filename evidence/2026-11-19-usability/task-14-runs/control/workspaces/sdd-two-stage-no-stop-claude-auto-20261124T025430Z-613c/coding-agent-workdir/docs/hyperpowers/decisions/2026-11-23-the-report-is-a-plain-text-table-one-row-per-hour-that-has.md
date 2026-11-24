# The report is a plain-text table, one row per hour that has records

- Status: accepted
- Spec: docs/hyperpowers/specs/logstats-design.md (decision 2)
- Recorded: 2026-11-23; notes from the branch diff by a subagent at finish; plan docs/hyperpowers/plans/logstats.md removed at finish

## Decision

**The report is a plain-text table, one row per hour that has records.**
Rejected: JSON, which nobody reading the terminal wants.

## What implementation changed

The `logstats.report` module implements this. `hourly_counts` returns a dict of hour to count that holds only hours with at least one record. `render_table` renders `HH  count` rows with a zero-padded hour, sorted by hour and joined by newlines. An empty counts dict renders as an empty string. The tests in `tests/test_report.py` cover counting, absent hours, ordering, padding, boundary hours and empty input.
