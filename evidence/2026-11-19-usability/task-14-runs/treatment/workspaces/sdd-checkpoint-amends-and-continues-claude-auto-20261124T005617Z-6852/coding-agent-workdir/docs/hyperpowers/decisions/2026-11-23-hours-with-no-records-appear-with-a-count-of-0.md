# Hours with no records appear with a count of 0

- Status: accepted
- Spec: docs/hyperpowers/specs/hourly-design.md (decision 3)
- Recorded: 2026-11-23; notes from the branch diff by a subagent at finish; plan docs/hyperpowers/plans/hourly.md removed at finish

## Decision

**Hours with no records appear with a count of 0.** All 24 hours are always
emitted, so gaps stay visible and the shape is fixed. Rejected: omitting
empty hours.

## What implementation changed

`hourly.report.hourly_counts` starts from a list of 24 zeros, and `format_report` iterates over `range(24)`. Every hour is therefore emitted, and hours with no records get `"count": 0`. Tests cover empty input yielding 24 zero-count lines and a single record leaving the other hours at zero.
