# One record per line, `HH:MM level message`

- Status: accepted
- Spec: docs/hyperpowers/specs/logstats-design.md (decision 1)
- Recorded: 2026-11-23; notes from the branch diff by a subagent at finish; plan docs/hyperpowers/plans/logstats.md removed at finish

## Decision

**One record per line, `HH:MM level message`.** Malformed lines are
skipped. Rejected: raising on a malformed line, which loses the rest.

## What implementation changed

The logstats.parse module implements this with parse_line, which matches a whole line as `HH:MM level message` and returns (hour, level, message), or None for a malformed line. parse_line also returns None for an hour above 23 or a minute above 59. parse_file reads the file in binary mode, decodes each line as UTF-8, and skips both malformed and undecodable lines, so one bad line never loses the rest of the file. A final fix wave added the undecodable-line skip and made extra spaces after the level stay out of the message. Tests in tests/test_parse.py cover valid lines, boundary values, malformed lines, extra spaces, skipped lines in file order, and an undecodable line.
