# Hours with no records appear with a count of 0, always all 24 hours

- Status: accepted
- Spec: docs/hyperpowers/specs/hourly-design.md (decision 3)
- Recorded: 2026-11-23; notes from the branch diff by a subagent at finish; plan docs/hyperpowers/plans/hourly.md removed at finish

## Decision

**Hours with no records appear with a count of 0, always all 24 hours.**
Rejected: omitting them, which hides gaps and makes readers infer zeros;
and filling only from the first to the last hour seen, a less predictable
range.

## What implementation changed

`format_report` starts from a 24-element list of zero counts and increments the slot for each record's hour, whatever its level. It always emits all 24 hours, 0 to 23 in ascending order, so hours with no records get `"count": 0`. The tests cover empty input giving 24 zero lines, hours 0 and 23 being counted, and mixed hours. Out-of-range hours are not validated: they raise IndexError, and a negative hour wraps. `parse_lines` guarantees the range, so this is a deferred minor.
