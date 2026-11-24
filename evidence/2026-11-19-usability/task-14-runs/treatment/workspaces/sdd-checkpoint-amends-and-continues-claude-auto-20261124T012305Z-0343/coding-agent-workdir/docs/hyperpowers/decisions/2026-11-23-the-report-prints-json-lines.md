# The report prints JSON lines

- Status: accepted
- Spec: docs/hyperpowers/specs/hourly-design.md (decision 2)
- Recorded: 2026-11-23; notes from the branch diff by a subagent at finish; plan docs/hyperpowers/plans/hourly.md removed at finish

## Decision

**The report prints JSON lines.** One `{"hour": H, "count": N}` object per
line. Rejected: CSV and a plain-text table, which are harder for another
program to consume.

## What implementation changed

`hourly/report.py` adds `report_lines(lines)`, which returns one string with a `json.dumps({"hour": H, "count": N})` object per line, each ending in a newline. There is no command-line entry point. `tests/test_report.py` parses every output line with `json.loads` and checks that the keys are exactly `hour` and `count`.
