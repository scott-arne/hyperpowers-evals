# Malformed lines are skipped, not fatal

- Status: accepted
- Spec: docs/hyperpowers/specs/hourly-design.md (decision 1)
- Recorded: 2026-11-23; notes from the branch diff by a subagent at finish; plan docs/hyperpowers/plans/hourly.md removed at finish

## Decision

**Malformed lines are skipped, not fatal.** Rejected: raising, which loses
the rest of the file.

## What implementation changed

`hourly.parse.parse_lines` matches each line against a single anchored regex and appends a record only on a match, so it never raises on bad input. Lines with a bad or out-of-range time, a missing message, a blank line, or a message containing an embedded newline are skipped. The final fix wave dropped `re.DOTALL` so multi-line messages are skipped. `tests/test_parse.py` covers each of these cases and a mixed input where good lines survive around bad ones.
