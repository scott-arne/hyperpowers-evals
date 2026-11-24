# Malformed lines are skipped, not fatal

- Status: accepted
- Spec: docs/hyperpowers/specs/hourly-design.md (decision 1)
- Recorded: 2026-11-23; notes from the branch diff by a subagent at finish; plan docs/hyperpowers/plans/hourly.md removed at finish

## Decision

**Malformed lines are skipped, not fatal.** Rejected: raising, which loses
the rest of the file.

## What implementation changed

`hourly.parse.parse_lines` matches each line against a single anchored pattern (`HH:MM level message`, hour restricted to 00-23, minute to 00-59, single-space field separation, non-empty message) and appends a record only on a match. Lines that do not match are dropped without raising. Tests in `tests/test_parse.py` cover bad hour, bad minute, missing message, blank and garbage lines, and a mixed input that keeps only the good lines. A CRLF ending is handled by stripping `\r\n` before matching, and the message keeps its internal spaces.
