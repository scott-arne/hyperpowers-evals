# Every hour 0-23 appears; hours with no records have count 0

- Status: accepted
- Spec: docs/hyperpowers/specs/hourly-design.md (decision 3)
- Recorded: 2026-11-23; notes from the branch diff by a subagent at finish; plan docs/hyperpowers/plans/hourly.md removed at finish

## Decision

**Every hour 0-23 appears; hours with no records have count 0.** Rejected:
omitting quiet hours, which makes the output's shape depend on the data and
hides gaps.

## What implementation changed

`format_report` keeps a 24-slot counter, increments the slot for each record's hour across all levels, and emits all 24 hours in ascending order. `tests/test_report.py` covers the empty list giving 24 zero-count lines, per-hour counts across several levels with zeros elsewhere, and hours ordered 0 through 23. Deferred minor: `format_report` has no range guard on the hour, since it relies on `parse_lines` returning hours 0-23.
