# The report is JSON lines, one object per hour with `hour` and `count`

- Status: accepted
- Spec: docs/hyperpowers/specs/hourly-design.md (decision 2)
- Recorded: 2026-11-23; notes from the branch diff by a subagent at finish; plan docs/hyperpowers/plans/hourly.md removed at finish

## Decision

**The report is JSON lines, one object per hour with `hour` and `count`.**
Rejected: CSV, whose fixed columns break positional readers if fields are
added; a plain-text table, which tools would have to scrape.

## What implementation changed

The new `hourly.report.format_report` takes the `(hour, level, message)` tuples from `parse_lines` and returns JSON lines. Each line is `json.dumps({"hour": h, "count": n})` followed by a newline, with the keys in that order. `tests/test_report.py` checks the exact output for empty input, that every line parses as JSON with keys `hour` and `count` in that order, and that the hours ascend.
