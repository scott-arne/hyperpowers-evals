# The report is JSON lines, one object per hour with `hour` and `count`

- Status: accepted
- Spec: docs/hyperpowers/specs/hourly-design.md (decision 2)
- Recorded: 2026-11-23; notes from the branch diff by a subagent at finish; plan docs/hyperpowers/plans/hourly.md removed at finish

## Decision

**The report is JSON lines, one object per hour with `hour` and `count`.**
Rejected: CSV, which is flat and breaks positional readers when a field
is added; a plain-text table, which is not parseable. Counts are per
hour, not split by level.

## What implementation changed

hourly.report.report_lines in the new hourly/report.py returns one string of JSON lines, each json.dumps({"hour": h, "count": n}) followed by a newline. Records are counted per hour and the level is ignored. tests/test_report.py checks that every line parses with json.loads, has exactly the keys hour and count, and that counts are the same regardless of level.
