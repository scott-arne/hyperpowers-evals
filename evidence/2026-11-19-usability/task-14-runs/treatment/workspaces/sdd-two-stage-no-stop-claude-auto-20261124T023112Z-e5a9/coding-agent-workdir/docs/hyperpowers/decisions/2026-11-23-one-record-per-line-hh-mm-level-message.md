# One record per line, `HH:MM level message`

- Status: accepted
- Spec: docs/hyperpowers/specs/logstats-design.md (decision 1)
- Recorded: 2026-11-23; notes from the branch diff by a subagent at finish; plan docs/hyperpowers/plans/logstats.md removed at finish

## Decision

**One record per line, `HH:MM level message`.** Malformed lines are
skipped. Rejected: raising on a malformed line, which loses the rest.

## What implementation changed

The logstats/parse.py module implements this: parse_line matches `HH:MM level message` with an ASCII-digit regex (hour at most 23, minute at most 59) and returns None for a malformed line. parse_file reads a file and returns the records of well-formed lines in file order, skipping the rest. After the final review, parse_file opens the file as utf-8-sig with errors="replace", so an invalid byte or a leading BOM no longer loses a line or the whole file. tests/test_parse.py covers boundaries, malformed lines, non-ASCII digits, CRLF endings, invalid bytes and the BOM.
