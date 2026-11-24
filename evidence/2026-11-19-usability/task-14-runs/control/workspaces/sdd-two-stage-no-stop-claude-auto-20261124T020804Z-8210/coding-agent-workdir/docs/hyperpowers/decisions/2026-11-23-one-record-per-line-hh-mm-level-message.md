# One record per line, `HH:MM level message`

- Status: accepted
- Spec: docs/hyperpowers/specs/logstats-design.md (decision 1)
- Recorded: 2026-11-23; notes from the branch diff by a subagent at finish; plan docs/hyperpowers/plans/logstats.md removed at finish

## Decision

**One record per line, `HH:MM level message`.** Malformed lines are
skipped. Rejected: raising on a malformed line, which loses the rest.

## What implementation changed

The parser module `logstats/parse.py` implements this decision. `parse_line` returns `(hour, level, message)` with an integer hour, or None for a malformed line. Malformed means a wrong field count, a time that is not two-digit ASCII `HH:MM`, an hour above 23, or a minute above 59. `parse_file` drops None results and keeps the order of the rest. A final fix wave changed `parse_file` to open the file with `errors="replace"`, so an undecodable byte no longer raises `UnicodeDecodeError` and loses the whole file. `ParseLineTests` and `ParseFileTests` pin both behaviors, including a test that an invalid UTF-8 line keeps its neighbouring records.
