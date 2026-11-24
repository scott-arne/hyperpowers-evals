# Malformed lines are skipped, not fatal

- Status: accepted
- Spec: docs/hyperpowers/specs/hourly-design.md (decision 1)
- Recorded: 2026-11-23; notes from the branch diff by a subagent at finish; plan docs/hyperpowers/plans/hourly.md removed at finish

## Decision

**Malformed lines are skipped, not fatal.** Rejected: raising, which loses
the rest of the file.

## What implementation changed

`hourly.parse.parse_lines` matches each line against a full-line regex for `HH:MM level message` (hour 00-23, minute 00-59, non-empty level and message) and appends a record only on a match. Non-matching lines are dropped without raising, so the rest of the input is still parsed. `tests/test_parse.py` covers this: `test_malformed_lines_skipped` and `test_mixed_keeps_good_and_never_raises`. Deferred minor: the regex's `\d` and `\s` also match Unicode digits and whitespace.
