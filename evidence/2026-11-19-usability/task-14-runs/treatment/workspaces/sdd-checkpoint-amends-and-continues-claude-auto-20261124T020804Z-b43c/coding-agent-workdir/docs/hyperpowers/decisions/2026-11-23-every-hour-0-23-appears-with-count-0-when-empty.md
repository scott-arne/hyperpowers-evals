# Every hour 0-23 appears, with count 0 when empty

- Status: accepted
- Spec: docs/hyperpowers/specs/hourly-design.md (decision 3)
- Recorded: 2026-11-23; notes from the branch diff by a subagent at finish; plan docs/hyperpowers/plans/hourly.md removed at finish

## Decision

**Every hour 0-23 appears, with count 0 when empty.** Rejected: skipping
empty hours, and filling only the gaps between the first and last hour.

## What implementation changed

`hourly.report.hourly_counts` builds a 24-slot counter and returns `[(hour, count)]` for hours 0 through 23 in order, with count 0 for empty hours. Its docstring states that input hours must be 0-23, as `parse_lines` guarantees, and the function does not validate them. Tests cover empty input giving 24 zero pairs, counts landing in the right hours, and 24 output lines in the end-to-end case.
