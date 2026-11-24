# The report is JSON lines, one object per hour with `hour` and `count`

- Status: accepted
- Spec: docs/hyperpowers/specs/hourly-design.md (decision 2)
- Recorded: 2026-11-23; notes from the branch diff by a subagent at finish; plan docs/hyperpowers/plans/hourly.md removed at finish

## Decision

**The report is JSON lines, one object per hour with `hour` and `count`.**
Rejected: CSV, which is awkward to extend with nested fields later, and a
plain-text table, which is fragile as input to other tools.

## What implementation changed

The `hourly.report` module adds `format_report`, which returns a string of JSON lines built with `json.dumps` of an object holding exactly `hour` and `count`, each followed by a newline. `tests/test_report.py` checks that every line parses to a dict with exactly those keys, and that the output ends with a newline and has no blank lines. The function takes the tuples from `parse_lines` and has no command-line entry point.
