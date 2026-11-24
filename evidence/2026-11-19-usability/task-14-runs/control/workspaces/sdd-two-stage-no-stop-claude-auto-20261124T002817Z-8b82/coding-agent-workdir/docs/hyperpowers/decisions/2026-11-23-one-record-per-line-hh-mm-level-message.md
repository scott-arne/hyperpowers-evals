# One record per line, `HH:MM level message`

- Status: accepted
- Spec: docs/hyperpowers/specs/logstats-design.md (decision 1)
- Recorded: 2026-11-23; notes from the branch diff by a subagent at finish; plan docs/hyperpowers/plans/logstats.md removed at finish

## Decision

**One record per line, `HH:MM level message`.** Malformed lines are
skipped. Rejected: raising on a malformed line, which loses the rest.

## What implementation changed

New module `logstats/parse.py` implements this decision. `parse_line` matches one `HH:MM level message` line with a full-match regex and returns `(hour, level, message)`, or None for a malformed line instead of raising. `parse_file` calls it on each line of the file and keeps only the non-None records, in file order, so malformed lines are skipped and the rest of the file is still read. `tests/test_parse.py` covers well-formed lines, bad hour, bad minute, single-digit hour, missing message, empty line, and a temporary file mixing good and malformed lines.
