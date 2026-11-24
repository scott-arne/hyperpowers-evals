# The report is JSON lines, one object per hour

- Status: accepted
- Spec: docs/hyperpowers/specs/hourly-design.md (decision 2)
- Recorded: 2026-11-23; notes from the branch diff by a subagent at finish; plan docs/hyperpowers/plans/hourly.md removed at finish

## Decision

**The report is JSON lines, one object per hour.** `{"hour": H, "count": N}`,
for scripts and `jq`. Rejected: CSV and a plain-text table.

## What implementation changed

Implemented in `hourly.report.report`, which returns one `json.dumps({"hour": H, "count": N})` object per hour, joined by newlines. `tests/test_report.py` checks that every line parses with `json.loads` and carries exactly the `hour` and `count` keys. No CSV or text-table output exists.
