# One record per line, `HH:MM level message`

- Status: accepted
- Spec: docs/hyperpowers/specs/logstats-design.md (decision 1)
- Recorded: 2026-11-23; notes from the branch diff by a subagent at finish; plan docs/hyperpowers/plans/logstats.md removed at finish

## Decision

**One record per line, `HH:MM level message`.** Malformed lines are
skipped. Rejected: raising on a malformed line, which loses the rest.

## What implementation changed

`logstats.parse.parse_line` matches `HH:MM level message` with a full-line regex and returns `(hour, level, message)` with an integer hour, or None for a malformed line. `parse_file` returns one record per well-formed line in file order and skips the rest. It opens the file as UTF-8 with `errors="replace"`, so an undecodable byte no longer raises and the other records survive. Tests in `tests/test_parse.py` cover the malformed-line cases, the skip-in-order behavior, and the invalid-UTF-8 case.
