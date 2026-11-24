# One record per line, `HH:MM level message`

- Status: accepted
- Spec: docs/hyperpowers/specs/logstats-design.md (decision 1)
- Recorded: 2026-11-23; notes from the branch diff by a subagent at finish; plan docs/hyperpowers/plans/logstats.md removed at finish

## Decision

**One record per line, `HH:MM level message`.** Malformed lines are
skipped. Rejected: raising on a malformed line, which loses the rest.

## What implementation changed

The `logstats.parse` module implements this: `parse_line` returns an `(hour, level, message)` tuple for a well-formed `HH:MM level message` line and None otherwise, and `parse_file` keeps every non-None result in order, so malformed lines are skipped. Beyond the spec, `parse_line` tolerates a trailing newline and treats hours above 23, minutes above 59 and non-ASCII-digit times as malformed. The hour in a record is an int from 0 to 23. After final review, `parse_file` opens the file with `errors="replace"`, so invalid UTF-8 bytes no longer abort the parse. The tests cover this in `ParseLineTest` and `ParseFileTest`, including an invalid-UTF-8 test and an empty-file test.
