# The report is a plain-text table, one row per hour that has records

- Status: accepted
- Spec: docs/hyperpowers/specs/logstats-design.md (decision 2)
- Recorded: 2026-11-23; notes from the branch diff by a subagent at finish; plan docs/hyperpowers/plans/logstats.md removed at finish

## Decision

**The report is a plain-text table, one row per hour that has records.**
Rejected: JSON, which nobody reading the terminal wants.

## What implementation changed

The logstats.report module implements this: hourly_counts builds a dict from hour string to record count, so only hours that have records appear. render_table returns a plain-text string with one `HH  count` row per hour, joined by newlines and sorted by hour, and returns an empty string for empty counts. The tests in test_report cover per-hour counts, empty input, hour ordering, and the empty table. No JSON output was added.
