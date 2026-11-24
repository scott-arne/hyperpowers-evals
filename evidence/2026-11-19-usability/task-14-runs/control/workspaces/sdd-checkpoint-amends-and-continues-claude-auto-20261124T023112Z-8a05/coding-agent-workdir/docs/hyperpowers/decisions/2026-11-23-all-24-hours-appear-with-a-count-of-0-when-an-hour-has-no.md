# All 24 hours appear, with a count of 0 when an hour has no records

- Status: accepted
- Spec: docs/hyperpowers/specs/hourly-design.md (decision 3)
- Recorded: 2026-11-23; notes from the branch diff by a subagent at finish; plan docs/hyperpowers/plans/hourly.md removed at finish

## Decision

**All 24 hours appear, with a count of 0 when an hour has no records.**
Rejected: listing only hours seen, which makes every consumer fill gaps.

## What implementation changed

`format_report` starts from a 24-slot counter and emits one line per hour, 0 through 23 in ascending order, so an hour with no records gets `"count": 0`. Every record is counted whatever its level. `tests/test_report.py` covers empty input giving 24 zero-count lines, counts summed across levels, and the edge hours 0 and 23.
