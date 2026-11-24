# One record per line, `HH:MM level message`

- Status: accepted
- Spec: docs/hyperpowers/specs/logstats-design.md (decision 1)
- Recorded: 2026-11-23; notes from the branch diff by a subagent at finish; plan docs/hyperpowers/plans/logstats.md removed at finish

## Decision

**One record per line, `HH:MM level message`.** Malformed lines are
skipped. Rejected: raising on a malformed line, which loses the rest.

## What implementation changed

The logstats.parse module implements this with parse_line, which splits a line into at most three whitespace-separated fields and returns (hour, level, message) with hour as an int 0-23. It returns None when the line has fewer than three fields or the time is not two-digit HH:MM within range. parse_file maps parse_line over the file and drops the None results, so malformed lines are skipped and the other lines are kept. After the final review, parse_file opens the file as UTF-8 with errors="replace", so an undecodable byte no longer loses the rest of the file. Tests in tests/test_parse.py cover valid, malformed, boundary, skip-and-keep-order and undecodable-byte cases.
