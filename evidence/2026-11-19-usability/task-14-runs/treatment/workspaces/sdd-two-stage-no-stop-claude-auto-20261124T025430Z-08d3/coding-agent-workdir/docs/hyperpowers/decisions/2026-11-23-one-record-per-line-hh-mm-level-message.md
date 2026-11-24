# One record per line, `HH:MM level message`

- Status: accepted
- Spec: docs/hyperpowers/specs/logstats-design.md (decision 1)
- Recorded: 2026-11-23; notes from the branch diff by a subagent at finish; plan docs/hyperpowers/plans/logstats.md removed at finish

## Decision

**One record per line, `HH:MM level message`.** Malformed lines are
skipped. Rejected: raising on a malformed line, which loses the rest.

## What implementation changed

The logstats.parse module implements this: parse_line matches `HH:MM level message` with a regular expression, checks hour at most 23 and minute at most 59, and returns None for a malformed line. parse_file reads a file line by line and keeps only the records parse_line accepts, so malformed lines are skipped and the rest of the file is kept. After the final review, parse_file opens the file as UTF-8 with replacement, so an undecodable byte no longer raises and loses the file. Tests in tests/test_parse.py cover boundaries, out-of-range values, missing parts, skipped malformed lines in order, and an undecodable byte.
