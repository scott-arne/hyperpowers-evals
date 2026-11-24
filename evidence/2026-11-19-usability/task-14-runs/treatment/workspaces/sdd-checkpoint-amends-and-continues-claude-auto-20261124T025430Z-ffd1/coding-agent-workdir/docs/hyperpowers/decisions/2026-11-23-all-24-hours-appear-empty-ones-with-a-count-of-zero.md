# All 24 hours appear, empty ones with a count of zero

- Status: accepted
- Spec: docs/hyperpowers/specs/hourly-design.md (decision 3)
- Recorded: 2026-11-23; notes from the branch diff by a subagent at finish; plan docs/hyperpowers/plans/hourly.md removed at finish

## Decision

**All 24 hours appear, empty ones with a count of zero.** Fixed shape and
visible gaps. Rejected: listing only hours with records, which hides
quiet hours.

## What implementation changed

`hourly.report.hourly_counts` starts from a list of 24 zeros indexed by hour, and `format_report` emits a row for every index from 0 to 23 in order. Hours with no records appear with `"count": 0`. `tests/test_report.py` asserts that empty input yields 24 zero rows. It also asserts that records in hours 0, 23 and 7 land in the right rows and that an untouched hour is 0.
