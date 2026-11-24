# Malformed lines are skipped, not fatal

- Status: accepted
- Spec: docs/hyperpowers/specs/hourly-design.md (decision 1)
- Recorded: 2026-11-23; notes from the branch diff by a subagent at finish; plan docs/hyperpowers/plans/hourly.md removed at finish

## Decision

**Malformed lines are skipped, not fatal.** Rejected: raising, which loses
the rest of the file.

## What implementation changed

`hourly.parse.parse_lines` matches each stripped line against a single compiled pattern with `fullmatch` and appends a record only on a match, so any non-matching line is dropped and never raises. The pattern requires a two-digit hour from 00 to 23 and minutes from 00 to 59. `tests/test_parse.py` covers the skip behaviour in `test_skips_malformed` (bad hour, bad minute, missing message, garbage, blank, one-digit hour, no separator) and `test_mixed_skips_only_bad`, which shows good lines surviving around bad ones.
