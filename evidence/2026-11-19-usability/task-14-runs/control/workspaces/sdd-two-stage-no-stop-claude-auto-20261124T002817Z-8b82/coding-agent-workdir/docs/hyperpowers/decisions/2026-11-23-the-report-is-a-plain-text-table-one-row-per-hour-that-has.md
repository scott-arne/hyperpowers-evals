# The report is a plain-text table, one row per hour that has records

- Status: accepted
- Spec: docs/hyperpowers/specs/logstats-design.md (decision 2)
- Recorded: 2026-11-23; notes from the branch diff by a subagent at finish; plan docs/hyperpowers/plans/logstats.md removed at finish

## Decision

**The report is a plain-text table, one row per hour that has records.**
Rejected: JSON, which nobody reading the terminal wants.

## What implementation changed

New module `logstats/report.py` implements this decision. `hourly_counts` turns records into a dict of hour to count, with keys only for hours that have records. `render_table` renders that dict as plain text, one zero-padded `HH  count` row per hour sorted ascending, joined by newlines with no trailing newline; an empty dict gives an empty string. `tests/test_report.py` covers empty input, only-hours-with-records, unordered input, and single-row and multi-row rendering. No JSON output exists.
