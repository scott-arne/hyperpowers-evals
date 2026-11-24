# Malformed lines are skipped, not fatal

- Status: accepted
- Spec: docs/hyperpowers/specs/hourly-design.md (decision 1)
- Recorded: 2026-11-23; notes from the branch diff by a subagent at finish; plan docs/hyperpowers/plans/hourly.md removed at finish

## Decision

**Malformed lines are skipped, not fatal.** Rejected: raising, which loses
the rest of the file.

## What implementation changed

`hourly.parse.parse_lines` matches each line against a single anchored regex and skips any line that does not match, never raising. Tests in `tests/test_parse.py` (`test_malformed_lines_skipped`, `test_bad_lines_do_not_stop_good_ones`) cover bad lines and check that good lines around them are still returned. As a consequence, `parse_lines` only emits hours 0-23, an invariant `format_report` relies on. Deferred minors on the parser: a dead `if message` check after `rstrip`, trailing message spaces trimmed, `\d` matching Unicode digits, and lines with a double space or tab before the message being skipped.
