# Malformed lines are skipped, not fatal

- Status: accepted
- Spec: docs/hyperpowers/specs/hourly-design.md (decision 1)
- Recorded: 2026-11-23; notes from the branch diff by a subagent at finish; plan docs/hyperpowers/plans/hourly.md removed at finish

## Decision

**Malformed lines are skipped, not fatal.** Rejected: raising, which loses
the rest of the file.

## What implementation changed

`hourly.parse.parse_lines` returns `(hour, level, message)` tuples for well-formed `HH:MM level message` lines and skips the rest instead of raising. Tests in `tests/test_parse.py` cover both well-formed and skipped lines, and a final fix wave added tests pinning CRLF stripping and trailing-whitespace trimming of the message.
