# One record per line, `HH:MM level message`

- Status: accepted
- Spec: docs/hyperpowers/specs/logstats-design.md (decision 1)
- Recorded: 2026-11-23; notes from the branch diff by a subagent at finish; plan docs/hyperpowers/plans/logstats.md removed at finish

## Decision

**One record per line, `HH:MM level message`.** Malformed lines are
skipped. Rejected: raising on a malformed line, which loses the rest.

## What implementation changed

`logstats/parse.py` implements `parse_line`, which returns `(hour, level, message)` for a `HH:MM level message` line and None otherwise, and `parse_file`, which drops the None results and keeps the rest in order. Malformed covers a non-matching shape, an hour above 23, a minute above 59 and a single-digit hour. After the final review, `parse_file` also opens the file with `utf-8-sig` and `errors="replace"`, so a bad byte or a leading BOM does not lose the file or its first record. `tests/test_parse.py` covers valid, malformed, skipped-line, empty-file, bad-byte and BOM cases, and `tests/test_end_to_end.py` covers a file with a garbage line and an out-of-range hour.
