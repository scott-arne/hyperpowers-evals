# Malformed lines are skipped, not fatal

- Status: accepted
- Spec: docs/hyperpowers/specs/hourly-design.md (decision 1)
- Recorded: 2026-11-23; notes from the branch diff by a subagent at finish; plan docs/hyperpowers/plans/hourly.md removed at finish

## Decision

**Malformed lines are skipped, not fatal.** Rejected: raising, which loses
the rest of the file.

## What implementation changed

`hourly.parse.parse_lines` collects `(hour, level, message)` tuples for lines matching a fullmatch regex and silently drops every other line, so one bad line never stops the rest of the file. Nothing in the parser raises. `tests/test_parse.py` covers this: a malformed-lines test expects an empty result, and a mixed-input test expects the good lines kept in order.
