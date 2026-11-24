# Malformed lines are skipped, not fatal

- Status: accepted
- Spec: docs/hyperpowers/specs/hourly-design.md (decision 1)
- Recorded: 2026-11-23; notes from the branch diff by a subagent at finish; plan docs/hyperpowers/plans/hourly.md removed at finish

## Decision

**Malformed lines are skipped, not fatal.** Rejected: raising, which loses
the rest of the file.

## What implementation changed

`hourly.parse.parse_lines` matches each stripped line against a module-level regex with `fullmatch` and appends a `(hour, level, message)` tuple only on a match, so a non-matching line is dropped and never raises. Hours must be two digits 00-23 and minutes two digits 00-59. `tests/test_parse.py` covers blank lines, hour 24, a one-digit hour, minute 60, missing level or message, free text, and a missing space, and expects only the well-formed line back.
