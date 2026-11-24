# The report is JSON lines, one object per hour

- Status: accepted
- Spec: docs/hyperpowers/specs/hourly-design.md (decision 2)
- Recorded: 2026-11-23; notes from the branch diff by a subagent at finish; plan docs/hyperpowers/plans/hourly.md removed at finish

## Decision

**The report is JSON lines, one object per hour.** Rejected: CSV and a
plain-text table, which are harder for programs to consume.

## What implementation changed

`hourly.report.to_json_lines` renders one `json.dumps({"hour": h, "count": c})` object per hour, in hour order, each followed by a newline. `tests/test_report.py` checks the exact line text, hour order and newline termination, and parses every output line back with `json.loads`. No CSV or text-table renderer exists.
