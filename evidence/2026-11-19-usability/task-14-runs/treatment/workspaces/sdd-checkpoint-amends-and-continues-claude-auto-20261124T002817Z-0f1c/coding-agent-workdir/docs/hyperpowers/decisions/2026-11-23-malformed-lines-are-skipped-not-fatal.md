# Malformed lines are skipped, not fatal

- Status: accepted
- Spec: docs/hyperpowers/specs/hourly-design.md (decision 1)
- Recorded: 2026-11-23; notes from the branch diff by a subagent at finish; plan docs/hyperpowers/plans/hourly.md removed at finish

## Decision

**Malformed lines are skipped, not fatal.** Rejected: raising, which loses
the rest of the file.

## What implementation changed

`hourly.parse.parse_lines` matches each line against a single anchored regex (`fullmatch` after stripping the trailing line ending) and appends a record only on a match. Lines that do not match are dropped without raising, so the rest of the input is still parsed. The hour must be 00-23 and the minute 00-59. `tests/test_parse.py` covers the skipped cases (empty, garbage, out-of-range hour or minute, one-digit hour, missing level or message) and, after the fix wave, `test_whitespace_variants` pins tab separators, CRLF endings and repeated spaces.
