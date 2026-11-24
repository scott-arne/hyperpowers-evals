# Malformed lines are skipped, not fatal

- Status: accepted
- Spec: docs/hyperpowers/specs/hourly-design.md (decision 1)
- Recorded: 2026-11-23; notes from the branch diff by a subagent at finish; plan docs/hyperpowers/plans/hourly.md removed at finish

## Decision

**Malformed lines are skipped, not fatal.** Rejected: raising, which loses
the rest of the file.

## What implementation changed

hourly.parse.parse_lines skips any line that does not fully match the HH:MM level message pattern and never raises. The pattern restricts hours to 00-23 and minutes to 00-59 and requires ASCII digits, a single space separator, and a non-empty message. parse_lines is implemented as a generator rather than returning a list. tests/test_parse.py covers a range of malformed lines being skipped, including out-of-range times, missing fields, and non-ASCII digits.
