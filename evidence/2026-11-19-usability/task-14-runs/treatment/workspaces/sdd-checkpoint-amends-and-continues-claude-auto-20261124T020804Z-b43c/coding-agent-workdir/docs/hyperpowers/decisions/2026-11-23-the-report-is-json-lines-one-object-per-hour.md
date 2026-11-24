# The report is JSON lines, one object per hour

- Status: accepted
- Spec: docs/hyperpowers/specs/hourly-design.md (decision 2)
- Recorded: 2026-11-23; notes from the branch diff by a subagent at finish; plan docs/hyperpowers/plans/hourly.md removed at finish

## Decision

**The report is JSON lines, one object per hour.** Rejected: CSV and a
plain-text table, which scripts and `jq` consume less directly.

## What implementation changed

`hourly.report.format_jsonl` returns one `json.dumps({"hour": h, "count": c})` line per `(hour, count)` pair, keys in the order `hour`, `count`, each line ending in a newline. It uses the standard library only, and no command-line entry point was added. `tests/test_report.py` checks the exact line `{"hour": 9, "count": 2}` and an end-to-end run from raw lines through `parse_lines`, `hourly_counts` and `format_jsonl`.
