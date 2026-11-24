# Malformed lines are skipped, not fatal

- Status: accepted
- Spec: docs/hyperpowers/specs/hourly-design.md (decision 1)
- Recorded: 2026-11-23; notes from the branch diff by a subagent at finish; plan docs/hyperpowers/plans/hourly.md removed at finish

## Decision

**Malformed lines are skipped, not fatal.** Rejected: raising, which loses
the rest of the file.

## What implementation changed

The hourly.parse module's parse_lines matches each line in full against a pattern for `HH:MM level message`, with hour 00-23 and minute 00-59, and appends a record only on a match. A non-matching line is dropped and never raises, so later lines are still parsed. The tests in tests/test_parse.py cover a list of malformed shapes (empty, out-of-range hour or minute, missing fields, extra or leading spaces) and check that bad lines do not stop good ones. The end-to-end test in tests/test_report.py also feeds a malformed line through parse_lines into format_report.
