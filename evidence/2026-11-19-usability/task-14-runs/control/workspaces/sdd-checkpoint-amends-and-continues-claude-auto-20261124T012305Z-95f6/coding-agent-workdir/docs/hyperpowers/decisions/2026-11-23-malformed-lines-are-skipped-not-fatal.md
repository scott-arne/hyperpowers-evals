# Malformed lines are skipped, not fatal

- Status: accepted
- Spec: docs/hyperpowers/specs/hourly-design.md (decision 1)
- Recorded: 2026-11-23; notes from the branch diff by a subagent at finish; plan docs/hyperpowers/plans/hourly.md removed at finish

## Decision

**Malformed lines are skipped, not fatal.** Rejected: raising, which loses
the rest of the file.

## What implementation changed

`hourly.parse.parse_lines` skips malformed lines and never raises on a bad line. It matches each line against a full-line regex (hour 00-23, minute 00-59, a level, a non-empty message), so lines such as `24:00 INFO late`, `12:05 INFO` and ` 12:05 INFO leading space` are dropped. A final-review fix in the same branch restricted the digit classes to ASCII, so non-ASCII digits are also skipped. `tests/test_parse.py` covers malformed lines, non-ASCII digits, and good lines that follow bad ones still being returned.
