# Hours with no records appear with a count of 0

- Status: accepted
- Spec: docs/hyperpowers/specs/hourly-design.md (decision 3)
- Recorded: 2026-11-23; notes from the branch diff by a subagent at finish; plan docs/hyperpowers/plans/hourly.md removed at finish

## Decision

**Hours with no records appear with a count of 0.** The report always has
24 lines, hours 0-23. Rejected: omitting empty hours, which makes readers
backfill gaps and hides quiet hours.

## What implementation changed

`report` starts from 24 zero counters, increments the counter for each record's hour, and emits all 24 hours in ascending order. Hours with no records therefore appear with `"count": 0`, and an empty input yields 24 zero-count lines. `tests/test_report.py` covers the empty input, several records in one hour, and records across hours. This decision was added at the Task 2 checkpoint together with Decision 2.
