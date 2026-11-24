# Malformed lines are skipped, not fatal

- Status: accepted
- Spec: docs/hyperpowers/specs/hourly-design.md (decision 1)
- Recorded: 2026-11-23; notes from the branch diff by a subagent at finish; plan docs/hyperpowers/plans/hourly.md removed at finish

## Decision

**Malformed lines are skipped, not fatal.** Rejected: raising, which loses
the rest of the file.

## What implementation changed

`hourly.parse.parse_lines` implements this: each line is matched in full against a single regular expression for `HH:MM level message`, and lines that do not match are dropped, so the function never raises on bad input. `tests/test_parse.py` covers well-formed lines, boundary times, a list of malformed shapes that must yield an empty result, and a mixed input in which the good lines survive.
