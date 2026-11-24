# The report is a plain-text table, one row per hour that has records

- Status: accepted
- Spec: docs/hyperpowers/specs/logstats-design.md (decision 2)
- Recorded: 2026-11-23; notes from the branch diff by a subagent at finish; plan docs/hyperpowers/plans/logstats.md removed at finish

## Decision

**The report is a plain-text table, one row per hour that has records.**
Rejected: JSON, which nobody reading the terminal wants.

## What implementation changed

`logstats/report.py` implements `hourly_counts`, which maps each hour that has records to its count, so absent hours get no entry. `render_table` renders one `HH  count` row per hour in that dict, with the hour zero-padded to two digits, sorted by hour and joined by newlines. An empty dict renders as an empty string. `tests/test_report.py` covers counting, empty input, iterator input, and sorted, padded rows.
