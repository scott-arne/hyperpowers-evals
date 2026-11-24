# All 24 hours appear, with zero counts for empty hours

- Status: accepted
- Spec: docs/hyperpowers/specs/hourly-design.md (decision 3)
- Recorded: 2026-11-23; notes from the branch diff by a subagent at finish; plan docs/hyperpowers/plans/hourly.md removed at finish

## Decision

**All 24 hours appear, with zero counts for empty hours.** Rejected:
listing only hours with records, which hides gaps and varies the shape.

## What implementation changed

`hourly.report.count_by_hour` starts from a list of 24 zeros, so every hour is present whether or not it has records. `to_json_lines` emits one line per list entry, so the output is always 24 lines. Tests cover empty input giving 24 zeros, counts spread across hours 0, 9 and 23, and an end-to-end case through `parse_lines` that asserts 24 rows.
