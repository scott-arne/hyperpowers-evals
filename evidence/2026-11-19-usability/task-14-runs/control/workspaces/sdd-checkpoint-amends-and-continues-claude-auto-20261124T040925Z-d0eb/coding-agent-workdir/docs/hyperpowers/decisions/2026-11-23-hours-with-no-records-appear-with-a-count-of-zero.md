# Hours with no records appear with a count of zero

- Status: accepted
- Spec: docs/hyperpowers/specs/hourly-design.md (decision 3)
- Recorded: 2026-11-23; notes from the branch diff by a subagent at finish; plan docs/hyperpowers/plans/hourly.md removed at finish

## Decision

**Hours with no records appear with a count of zero.** The report always
has 24 lines, so silence in an hour is visible without the reader knowing
the hour range. Rejected: listing only observed hours, where an absent hour
is ambiguous and consumers must fill gaps themselves.

## What implementation changed

The hourly.report module's count_by_hour starts from a list of 24 zeros indexed by hour, so every hour is present whether or not it has records. format_report iterates all 24 entries in order from 0 to 23, so hours with no records print `"count": 0` and empty input yields 24 zero lines. The tests cover zero-filled hours, empty input for both functions, and the hour sequence 0 through 23.
