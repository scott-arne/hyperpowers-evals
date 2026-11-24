# Hours with no records appear with a count of zero

- Status: accepted
- Spec: docs/hyperpowers/specs/hourly-design.md (decision 3)
- Recorded: 2026-11-23; notes from the branch diff by a subagent at finish; plan docs/hyperpowers/plans/hourly.md removed at finish

## Decision

**Hours with no records appear with a count of zero.** The report always
has 24 lines. Rejected: listing only hours with records, which hides quiet
hours.

## What implementation changed

`report` always emits 24 lines, hours 0-23 in ascending order, with count 0 for hours that have no records. Empty input yields 24 zero rows. `tests/test_report.py` covers counts per hour, zero rows for missing hours (the final fix wave added an assertion on hour 5's count), empty input and ordering. `report` does not guard against hours outside 0-23, because input comes only from `parse_lines`.
