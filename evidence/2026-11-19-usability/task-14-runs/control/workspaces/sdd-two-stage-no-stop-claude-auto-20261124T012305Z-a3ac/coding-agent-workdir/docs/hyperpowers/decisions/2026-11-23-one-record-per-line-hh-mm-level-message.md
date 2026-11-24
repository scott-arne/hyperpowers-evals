# One record per line, `HH:MM level message`

- Status: accepted
- Spec: docs/hyperpowers/specs/logstats-design.md (decision 1)
- Recorded: 2026-11-23; notes from the branch diff by a subagent at finish; plan docs/hyperpowers/plans/logstats.md removed at finish

## Decision

**One record per line, `HH:MM level message`.** Malformed lines are
skipped. Rejected: raising on a malformed line, which loses the rest.

## What implementation changed

`logstats/parse.py` adds `parse_line`, which splits `HH:MM level message` on single spaces and returns `(hour, level, message)` with hour as an int, or None for a malformed line. Malformed means a bad time (not two ASCII digits, a colon, two ASCII digits, with hour at most 23 and minute at most 59), a missing level, or an empty message. `parse_file` reads the file and keeps only the records `parse_line` accepts, in file order, so no malformed line raises or stops the read. A final fix wave made `parse_file` open the file with `utf-8-sig` and `errors="replace"`, so a BOM or undecodable bytes no longer raise `UnicodeDecodeError`. `tests/test_parse.py` pins these cases, including skipping malformed lines in a file and the BOM and undecodable-byte file. A double space after the time is rejected, and the deferred-minor ledger line notes that no test pinned multi-space separator rejection; the final test file does include a double-space case.
