# Malformed lines are skipped, not fatal

- Status: accepted
- Spec: docs/hyperpowers/specs/hourly-design.md (decision 1)
- Recorded: 2026-11-23; notes from the branch diff by a subagent at finish; plan docs/hyperpowers/plans/hourly.md removed at finish

## Decision

**Malformed lines are skipped, not fatal.** Rejected: raising, which loses
the rest of the file.

## What implementation changed

`hourly.parse.parse_lines` is a generator that matches each line against a full-match regex for `HH:MM level message` (hour 00-23, minute 00-59, non-blank message) and yields `(hour, level, message)` with the hour as an int. A line that does not match is skipped, so later good lines are still yielded. `tests/test_parse.py` covers this: `test_malformed_lines_skipped` checks that a range of bad lines yields nothing, and `test_bad_lines_do_not_stop_good_ones` checks that good lines around bad ones still come through. Deferred minors: the regex `\d` was left to match non-ASCII digits, and there is no CRLF or explicit `:59` minute test.
