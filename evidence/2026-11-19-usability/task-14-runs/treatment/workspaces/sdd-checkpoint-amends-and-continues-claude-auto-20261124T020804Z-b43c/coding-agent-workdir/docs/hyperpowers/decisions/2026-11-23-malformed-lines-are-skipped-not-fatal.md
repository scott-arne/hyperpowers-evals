# Malformed lines are skipped, not fatal

- Status: accepted
- Spec: docs/hyperpowers/specs/hourly-design.md (decision 1)
- Recorded: 2026-11-23; notes from the branch diff by a subagent at finish; plan docs/hyperpowers/plans/hourly.md removed at finish

## Decision

**Malformed lines are skipped, not fatal.** Rejected: raising, which loses
the rest of the file.

## What implementation changed

`hourly.parse.parse_lines` skips lines that do not match the `HH:MM level message` pattern and keeps yielding the rest, so a bad line never raises. Matching is strict: hours 00-23, minutes 00-59, ASCII digits only, a single space separator (a tab is rejected), and a non-blank message. Trailing `\r\n` is stripped before matching. `tests/test_parse.py` covers malformed lines, non-ASCII digits, blank messages, tab separators, CRLF endings, and good lines kept in order among bad ones.
