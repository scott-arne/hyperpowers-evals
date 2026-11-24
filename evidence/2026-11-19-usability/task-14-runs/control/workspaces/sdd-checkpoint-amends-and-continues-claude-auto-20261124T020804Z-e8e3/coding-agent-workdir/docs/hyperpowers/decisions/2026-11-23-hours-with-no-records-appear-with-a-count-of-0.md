# Hours with no records appear with a count of 0

- Status: accepted
- Spec: docs/hyperpowers/specs/hourly-design.md (decision 3)
- Recorded: 2026-11-23; notes from the branch diff by a subagent at finish; plan docs/hyperpowers/plans/hourly.md removed at finish

## Decision

**Hours with no records appear with a count of 0.** Rejected: listing
only hours seen, which leaves consumers to infer gaps; all 24 hours keep
the output a fixed shape.

## What implementation changed

`report_lines` starts a 24-element list of zeros, increments the slot for each record's hour, and enumerates all 24 slots, so the output is always 24 lines for hours 0 through 23 in ascending order. `tests/test_report.py` asserts that empty input yields 24 lines with count 0, and that records at hours 0, 9, 9 and 23 give counts 1, 2 and 1 with 0 elsewhere.
