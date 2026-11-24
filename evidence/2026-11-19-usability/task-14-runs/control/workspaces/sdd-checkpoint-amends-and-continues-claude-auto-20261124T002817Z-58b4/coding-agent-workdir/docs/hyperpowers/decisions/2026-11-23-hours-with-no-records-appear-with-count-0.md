# Hours with no records appear with count 0

- Status: accepted
- Spec: docs/hyperpowers/specs/hourly-design.md (decision 3)
- Recorded: 2026-11-23; notes from the branch diff by a subagent at finish; plan docs/hyperpowers/plans/hourly.md removed at finish

## Decision

**Hours with no records appear with count 0.** Rejected: omitting them;
readers always get 24 rows, and quiet hours stay visible.

## What implementation changed

`report_lines` starts from 24 zeroed counters, so it always returns 24 lines in ascending hour order, and hours with no records appear with count 0. `test_empty_gives_24_zero_lines`, `test_counts_across_hours_and_levels` and `test_hour_order` cover this. An hour outside 0 to 23 is not validated in `report_lines` (it would raise or wrap); this was deferred as minor, since `parse_lines` only produces hours 0 to 23.
