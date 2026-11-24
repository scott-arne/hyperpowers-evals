# The report is JSON lines, one object per hour with `hour` and `count`

- Status: accepted
- Spec: docs/hyperpowers/specs/hourly-design.md (decision 2)
- Recorded: 2026-11-23; notes from the branch diff by a subagent at finish; plan docs/hyperpowers/plans/hourly.md removed at finish

## Decision

**The report is JSON lines, one object per hour with `hour` and `count`.**
Rejected: CSV and a plain-text table, which are harder for programs to
consume and extend.

## What implementation changed

`hourly.report.format_report` builds one `json.dumps({"hour": h, "count": n})` object per hour and joins them with newlines, ending with a trailing newline. `hourly_counts` supplies the per-hour counts, with all levels counted together. Tests in `tests/test_report.py` check that each line parses as JSON with exactly the keys `hour` and `count`, that lines run in hour order, that exact strings match, and that the report ends with a single newline. An end-to-end test feeds `parse_lines` output into `format_report`.
