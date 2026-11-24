# Malformed lines are skipped, not fatal

- Status: accepted
- Spec: docs/hyperpowers/specs/hourly-design.md (decision 1)
- Recorded: 2026-11-23; notes from the branch diff by a subagent at finish; plan docs/hyperpowers/plans/hourly.md removed at finish

## Decision

**Malformed lines are skipped, not fatal.** Rejected: raising, which loses
the rest of the file.

## What implementation changed

`hourly.parse.parse_lines` matches each line with a full-match regex and appends a record only on a match, so malformed lines are skipped and never raise. The regex was later restricted to ASCII digits, so non-ASCII digits in the time are also skipped. Tests in `tests/test_parse.py` cover the skip cases: out-of-range times, missing fields, a double space before the message, and non-ASCII digits. They also cover CRLF-terminated lines and a mixed good-and-bad input.
