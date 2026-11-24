# One record per line, `HH:MM level message`

- Status: accepted
- Spec: docs/hyperpowers/specs/logstats-design.md (decision 1)
- Recorded: 2026-11-23; notes from the branch diff by a subagent at finish; plan docs/hyperpowers/plans/logstats.md removed at finish

## Decision

**One record per line, `HH:MM level message`.** Malformed lines are
skipped. Rejected: raising on a malformed line, which loses the rest.

## What implementation changed

The logstats.parse module implements this: parse_line matches a whole line against one regular expression for `HH:MM level message`, with hour 00-23 and minute 00-59, and returns an (hour, level, message) tuple with the hour kept as a two-digit string, or None for a malformed line. parse_file returns the records of every well-formed line in order and drops malformed lines, so one bad line never loses the rest. After the final review, parse_file opens the file as utf-8-sig with errors="replace", so a leading BOM does not drop the first record and invalid bytes do not abort the parse. The tests in test_parse cover valid lines, the hour and minute boundaries, a list of malformed shapes, skipping malformed lines while keeping order, invalid bytes, and a leading BOM.
