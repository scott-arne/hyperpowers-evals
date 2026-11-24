# The report is JSON lines, one object per hour with `hour` and `count`

- Status: accepted
- Spec: docs/hyperpowers/specs/hourly-design.md (decision 2)
- Recorded: 2026-11-23; notes from the branch diff by a subagent at finish; plan docs/hyperpowers/plans/hourly.md removed at finish

## Decision

**The report is JSON lines, one object per hour with `hour` and `count`.**
Rejected: CSV and a plain-text table; the human partner chose JSON lines at
the checkpoint for script and `jq` consumption.

## What implementation changed

`hourly.report.format_report` returns one `json.dumps({"hour": H, "count": N})` per hour, each followed by a newline. `tests/test_report.py` checks that every line parses with `json.loads` and that the output ends with a newline. The exact-keys test inspects the lines of a single-record report only. Decision 2 was added to the spec at the Task 2 checkpoint, and the plan gained Task 3 to implement it.
