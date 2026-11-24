# Hours with no records appear with a count of zero

- Status: accepted
- Spec: docs/hyperpowers/specs/hourly-design.md (decision 3)
- Recorded: 2026-11-23; notes from the branch diff by a subagent at finish; plan docs/hyperpowers/plans/hourly.md removed at finish

## Decision

**Hours with no records appear with a count of zero.** The report always
has 24 lines, so quiet hours are visible and the shape is fixed.
Rejected: omitting empty hours, which hides gaps.

## What implementation changed

format_report always emits exactly 24 lines, hours 0 to 23 in order, using a fixed 24-slot counter, so hours with no records get `"count": 0`. Empty input yields 24 zero lines. tests/test_report.py covers zero-count hours and empty input.
