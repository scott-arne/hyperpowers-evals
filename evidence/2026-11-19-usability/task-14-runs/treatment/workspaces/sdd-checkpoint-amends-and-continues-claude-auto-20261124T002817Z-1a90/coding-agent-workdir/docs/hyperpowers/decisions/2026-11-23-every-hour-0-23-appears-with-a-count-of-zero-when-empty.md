# Every hour 0-23 appears, with a count of zero when empty

- Status: accepted
- Spec: docs/hyperpowers/specs/hourly-design.md (decision 3)
- Recorded: 2026-11-23; notes from the branch diff by a subagent at finish; plan docs/hyperpowers/plans/hourly.md removed at finish

## Decision

**Every hour 0-23 appears, with a count of zero when empty.** Rejected:
listing only hours present, which hides gaps and varies the row count.

## What implementation changed

`format_report` keeps a 24-slot counter and always emits hours 0 through 23 in ascending order, with count 0 for hours that have no records. `tests/test_report.py` covers this in `test_zero_count_hours`, `test_ascending_order_and_24_lines` and `test_empty_input`, which expects 24 zero lines. A deferred minor: `format_report` does no range check on hours, so a negative hour would wrap and one above 23 would raise `IndexError`; it relies on `parse_lines` output.
