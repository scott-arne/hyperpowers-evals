# One record per line, `HH:MM level message`

- Status: accepted
- Spec: docs/hyperpowers/specs/logstats-design.md (decision 1)
- Recorded: 2026-11-23; notes from the branch diff by a subagent at finish; plan docs/hyperpowers/plans/logstats.md removed at finish

## Decision

**One record per line, `HH:MM level message`.** Malformed lines are
skipped. Rejected: raising on a malformed line, which loses the rest.

## What implementation changed

New `logstats/parse.py`: `parse_line` matches one `HH:MM level message` line with a regex and returns `(hour, level, message)`, or None when the line is malformed. `parse_file` maps `parse_line` over the file and drops the None results, so malformed lines are skipped and the rest of the file is still read. `tests/test_parse.py` covers well-formed, multi-word message, midnight and many malformed shapes, plus a temporary-file test showing malformed lines are skipped in file order.
