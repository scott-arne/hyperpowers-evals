# All 24 hours appear, empty ones with a count of 0

- Status: accepted
- Spec: docs/hyperpowers/specs/hourly-design.md (decision 3)
- Recorded: 2026-11-23; notes from the branch diff by a subagent at finish; plan docs/hyperpowers/plans/hourly.md removed at finish

## Decision

**All 24 hours appear, empty ones with a count of 0.** Rejected: only
hours seen, which hides quiet hours.

## What implementation changed

`hourly.report.report` starts from 24 zeroed counters and emits one row per hour from 0 to 23 in order. Hours with no records therefore appear with `"count": 0`. `test_empty_gives_24_zero_rows`, `test_mixed_counts` and `test_hours_in_order` cover this.
