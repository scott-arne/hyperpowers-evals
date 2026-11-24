# One record per line, `HH:MM level message`

- Status: accepted
- Spec: docs/hyperpowers/specs/logstats-design.md (decision 1)
- Recorded: 2026-11-23; notes from the branch diff by a subagent at finish; plan docs/hyperpowers/plans/logstats.md removed at finish

## Decision

**One record per line, `HH:MM level message`.** Malformed lines are
skipped. Rejected: raising on a malformed line, which loses the rest.

## What implementation changed

`logstats/parse.py` implements `parse_line`, which returns `(hour, level, message)` for an `HH:MM level message` line and None for a malformed one. A line is malformed when the time is not two ASCII digits, the hour is above 23, the minute is above 59, or the level or message is missing. `parse_file` skips None results and returns the remaining records in order. In a final fix wave the pattern was changed from `\d` to `[0-9]`, so non-ASCII digits are rejected. `parse_file` also opens the file with `errors="replace"`, so invalid UTF-8 no longer raises `UnicodeDecodeError` and loses the rest of the file. `tests/test_parse.py` covers valid lines, boundaries, bad times, non-ASCII digits, missing fields, CRLF and unterminated last lines, and an invalid-UTF-8 line that is skipped.
