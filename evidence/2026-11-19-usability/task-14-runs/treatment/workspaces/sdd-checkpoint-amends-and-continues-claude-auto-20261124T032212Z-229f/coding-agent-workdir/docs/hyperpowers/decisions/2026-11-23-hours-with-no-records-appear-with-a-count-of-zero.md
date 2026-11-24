# Hours with no records appear with a count of zero

- Status: accepted
- Spec: docs/hyperpowers/specs/hourly-design.md (decision 3)
- Recorded: 2026-11-23; notes from the branch diff by a subagent at finish; plan docs/hyperpowers/plans/hourly.md removed at finish

## Decision

**Hours with no records appear with a count of zero.** The report always
has 24 lines, 0-23. Rejected: omitting empty hours, which hides quiet
periods.

## What implementation changed

`hourly.report.hourly_counts` starts from 24 zeroed slots, increments the slot for each record's hour, and returns `(hour, count)` pairs for hours 0-23 in order. Empty input therefore yields 24 `(h, 0)` pairs, which `tests/test_report.py` checks along with counts across several hours.
