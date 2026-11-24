# One record per line, `HH:MM level message`

- Status: accepted
- Spec: docs/hyperpowers/specs/logstats-design.md (decision 1)
- Recorded: 2026-11-23; notes from the branch diff by a subagent at finish; plan docs/hyperpowers/plans/logstats.md removed at finish

## Decision

**One record per line, `HH:MM level message`.** Malformed lines are
skipped. Rejected: raising on a malformed line, which loses the rest.

## What implementation changed

Implemented in `logstats/parse.py`. `parse_line` returns `(hour, level, message)` for a `HH:MM level message` line and None for a malformed one. A line is malformed if it lacks three whitespace-separated fields, if the time is not two digits, a colon and two digits, or if the hour is above 23 or the minute above 59. `parse_file` reads the file as UTF-8 and drops None results, so malformed and blank lines are skipped and the remaining records stay in file order. `tests/test_parse.py` covers valid lines, bounds, malformed variants, and a temporary file mixing good, blank and garbage lines.
