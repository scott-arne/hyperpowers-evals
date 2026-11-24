# Malformed lines are skipped, not fatal

- Status: accepted
- Spec: docs/hyperpowers/specs/hourly-design.md (decision 1)
- Recorded: 2026-11-23; notes from the branch diff by a subagent at finish; plan docs/hyperpowers/plans/hourly.md removed at finish

## Decision

**Malformed lines are skipped, not fatal.** Rejected: raising, which loses
the rest of the file.

## What implementation changed

Implemented in `hourly.parse.parse_lines`, which matches each line against a full-line `HH:MM level message` pattern and drops any line that does not match instead of raising. Lines with an hour above 23 or a minute above 59 are also skipped, as are empty, level-only, single-digit-time and leading-whitespace lines. `tests/test_parse.py` covers these cases in `test_malformed_skipped`, and the well-formed lines around them still come through.
