# All 24 hours appear, with zero counts

- Status: accepted
- Spec: docs/hyperpowers/specs/hourly-design.md (decision 3)
- Recorded: 2026-11-23; notes from the branch diff by a subagent at finish; plan docs/hyperpowers/plans/hourly.md removed at finish

## Decision

**All 24 hours appear, with zero counts.** Rejected: listing only hours
with records, where a missing hour cannot be told from an unnoticed gap.

## What implementation changed

`count_by_hour(records)` starts from a list of 24 zeros indexed by hour and counts all levels together. `report_lines` emits one line for each index 0 to 23 in order, so hours without records appear with a count of 0. `tests/test_report.py` checks that empty input gives 24 lines with hours 0 to 23 and all counts 0. It also checks that counts land in hours 9 and 23 and that malformed lines are not counted.
