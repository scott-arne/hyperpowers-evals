# The report is JSON lines with all 24 hours

- Status: accepted
- Spec: docs/hyperpowers/specs/hourly-design.md (decision 2)
- Recorded: 2026-11-23; notes from the branch diff by a subagent at finish; plan docs/hyperpowers/plans/hourly.md removed at finish

## Decision

**The report is JSON lines with all 24 hours.** One object per hour with
`hour` and `count`, zero-count hours included. Rejected: CSV and a
plain-text table (the human partner chose JSON lines for tool
consumption), and omitting empty hours, which hides silent hours.

## What implementation changed

`hourly.report.report_lines` takes an iterable of `(hour, level, message)` records and returns a list of 24 `json.dumps({"hour": h, "count": n})` strings, hours 0 through 23 in ascending order. It counts every record in an hour whatever its level, and an hour with no records gets `"count": 0`. `tests/test_report.py` covers per-hour counts across levels, all 24 hours in order with zeros, empty input, generator input, and exactly the keys `hour` and `count`. Task 3 in the plan implemented this decision. `report_lines` does not guard against out-of-range hours; this is a deferred minor, and `parse_lines` cannot produce such hours.
