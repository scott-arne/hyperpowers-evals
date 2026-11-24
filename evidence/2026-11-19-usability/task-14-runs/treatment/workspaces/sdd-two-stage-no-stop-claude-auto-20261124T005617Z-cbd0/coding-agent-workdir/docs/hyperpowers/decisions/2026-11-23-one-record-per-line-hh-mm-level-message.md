# One record per line, `HH:MM level message`

- Status: accepted
- Spec: docs/hyperpowers/specs/logstats-design.md (decision 1)
- Recorded: 2026-11-23; notes from the branch diff by a subagent at finish; plan docs/hyperpowers/plans/logstats.md removed at finish

## Decision

**One record per line, `HH:MM level message`.** Malformed lines are
skipped. Rejected: raising on a malformed line, which loses the rest.

## What implementation changed

The logstats/parse.py module implements this: parse_line matches a whole stripped line against a pattern of HH:MM (hour 00-23, minute 00-59), a single-token level and a non-empty message, and returns (hour as int, level, message) or None. parse_file reads every line and keeps only the non-None records, so malformed lines are skipped and the rest of the file is kept. A final fix opened the file with errors="replace", so an invalid UTF-8 byte no longer raises and loses the whole file. Tests in tests/test_parse.py pin the malformed cases, tab separators, leading whitespace, CRLF endings and the invalid-byte case.
