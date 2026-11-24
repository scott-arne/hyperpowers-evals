# Malformed lines are skipped, not fatal

- Status: accepted
- Spec: docs/hyperpowers/specs/hourly-design.md (decision 1)
- Recorded: 2026-11-23; notes from the branch diff by a subagent at finish; plan docs/hyperpowers/plans/hourly.md removed at finish

## Decision

**Malformed lines are skipped, not fatal.** Rejected: raising, which loses
the rest of the file.

## What implementation changed

The `hourly.parse` module adds `parse_lines`, which matches each line against an anchored `HH:MM level message` pattern and appends `(hour, level, message)` only for full matches. Lines that do not match, such as an out-of-range hour or minute, a one-digit hour, or a missing message, are dropped without raising, so the rest of the input is still parsed. `tests/test_parse.py` covers well-formed lines, a set of malformed lines that are skipped, and empty input.
