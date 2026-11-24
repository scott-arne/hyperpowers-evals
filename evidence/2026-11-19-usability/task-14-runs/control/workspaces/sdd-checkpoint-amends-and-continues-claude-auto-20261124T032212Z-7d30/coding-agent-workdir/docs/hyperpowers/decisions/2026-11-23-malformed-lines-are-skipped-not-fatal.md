# Malformed lines are skipped, not fatal

- Status: accepted
- Spec: docs/hyperpowers/specs/hourly-design.md (decision 1)
- Recorded: 2026-11-23; notes from the branch diff by a subagent at finish; plan docs/hyperpowers/plans/hourly.md removed at finish

## Decision

**Malformed lines are skipped, not fatal.** Rejected: raising, which loses
the rest of the file.

## What implementation changed

`hourly.parse.parse_lines` matches each line against a full-line pattern for `HH:MM level message` and appends a record only on a match; non-matching lines are dropped without raising. `tests/test_parse.py::test_malformed_skipped` covers empty, out-of-range hour or minute, short hour, missing message, and non-numeric lines. The parser also strips trailing whitespace and the line ending before matching. Deferred minor: the hour pattern uses `\d`, which accepts Unicode digits, and no test covers tab or multi-space separators.
