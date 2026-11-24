# Malformed lines are skipped, not fatal

- Status: accepted
- Spec: docs/hyperpowers/specs/hourly-design.md (decision 1)
- Recorded: 2026-11-23; notes from the branch diff by a subagent at finish; plan docs/hyperpowers/plans/hourly.md removed at finish

## Decision

**Malformed lines are skipped, not fatal.** Rejected: raising, which loses
the rest of the file.

## What implementation changed

`hourly.parse.parse_lines` skips lines that do not fully match the `HH:MM level message` pattern instead of raising, so the rest of the input is still parsed. `tests/test_parse.py` covers this in `test_malformed_skipped` (bad hour, bad minute, missing message, extra spaces, empty lines), and `test_parse_and_report_end_to_end` in `tests/test_report.py` checks that a malformed line is dropped before reporting.
