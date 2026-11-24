# The report is JSON lines

- Status: accepted
- Spec: docs/hyperpowers/specs/hourly-design.md (decision 2)
- Recorded: 2026-11-23; notes from the branch diff by a subagent at finish; plan docs/hyperpowers/plans/hourly.md removed at finish

## Decision

**The report is JSON lines.** One JSON object per hour, for feeding other
tools. Rejected: a plain-text table (hard to parse) and CSV.

## What implementation changed

`hourly.report.format_report` emits one `json.dumps({"hour": h, "count": n})` object per line, joined with a newline and with no trailing newline. `tests/test_report.py` checks that every line parses with `json.loads` to exactly the keys `hour` and `count`, and checks the exact text of the first line. No CLI entry point was added.
