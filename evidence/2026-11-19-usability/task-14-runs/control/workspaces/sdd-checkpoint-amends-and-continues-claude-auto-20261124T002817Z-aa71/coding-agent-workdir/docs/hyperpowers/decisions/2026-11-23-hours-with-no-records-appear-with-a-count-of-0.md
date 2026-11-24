# Hours with no records appear with a count of 0

- Status: accepted
- Spec: docs/hyperpowers/specs/hourly-design.md (decision 3)
- Recorded: 2026-11-23; notes from the branch diff by a subagent at finish; plan docs/hyperpowers/plans/hourly.md removed at finish

## Decision

**Hours with no records appear with a count of 0.** The report always has
24 lines. Rejected: omitting empty hours, which pushes gap-filling onto
every consumer.

## What implementation changed

`build_report` starts from a 24-slot list of zeros, increments the slot for each record's hour, and emits all 24 slots in ascending order. Hours with no records therefore appear with `"count": 0`. `test_zero_filled`, `test_empty_input` (exactly 24 zero lines) and `test_ascending_order` cover this. `test_zero_filled` does not assert that hour 5 has count 1.
