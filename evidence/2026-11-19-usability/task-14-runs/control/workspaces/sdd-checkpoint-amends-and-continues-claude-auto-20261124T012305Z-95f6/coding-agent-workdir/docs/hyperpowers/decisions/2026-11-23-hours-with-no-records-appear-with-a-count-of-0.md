# Hours with no records appear with a count of 0

- Status: accepted
- Spec: docs/hyperpowers/specs/hourly-design.md (decision 3)
- Recorded: 2026-11-23; notes from the branch diff by a subagent at finish; plan docs/hyperpowers/plans/hourly.md removed at finish

## Decision

**Hours with no records appear with a count of 0.** The report is always
24 lines, so readers can index by hour. Rejected: omitting empty hours,
which makes every reader fill the gaps itself.

## What implementation changed

`format_report` always returns exactly 24 lines for hours 0-23 ascending. It starts from 24 zero counts, so an hour with no records appears with `"count": 0`, and every record counts toward its hour whatever its level. `tests/test_report.py` covers the all-zero report for empty input, per-hour counts across levels, and a parse-then-format case where malformed lines are skipped and empty hours stay at 0.
