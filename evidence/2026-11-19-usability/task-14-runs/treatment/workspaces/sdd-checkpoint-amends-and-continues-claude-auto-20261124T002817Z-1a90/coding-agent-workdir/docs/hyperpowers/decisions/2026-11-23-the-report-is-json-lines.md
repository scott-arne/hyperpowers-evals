# The report is JSON lines

- Status: accepted
- Spec: docs/hyperpowers/specs/hourly-design.md (decision 2)
- Recorded: 2026-11-23; notes from the branch diff by a subagent at finish; plan docs/hyperpowers/plans/hourly.md removed at finish

## Decision

**The report is JSON lines.** One `{"hour": H, "count": N}` object per
line. Rejected: CSV and a plain-text table, which are harder to pipe into
tools and to extend with fields later.

## What implementation changed

`hourly.report.format_report` returns one `json.dumps({"hour": H, "count": N})` object per line, each followed by a newline. It does no file I/O and has no CLI. `tests/test_report.py` checks the exact line text and parses each line back with `json.loads`.
