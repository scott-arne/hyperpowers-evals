# One record per line, `HH:MM level message`

- Status: accepted
- Spec: docs/hyperpowers/specs/logstats-design.md (decision 1)
- Recorded: 2026-11-23; notes from the branch diff by a subagent at finish; plan docs/hyperpowers/plans/logstats.md removed at finish

## Decision

**One record per line, `HH:MM level message`.** Malformed lines are
skipped. Rejected: raising on a malformed line, which loses the rest.

## What implementation changed

`logstats/parse.py` implements this with `parse_line`, which returns `(hour, level, message)` for a well-formed line and None otherwise, and `parse_file`, which keeps only the well-formed lines in file order. A malformed line is skipped, never raised on. The final review wave tightened what counts as malformed. `parse_line` now matches only ASCII digits, so non-ASCII digits are rejected. `parse_file` opens the file with `errors="replace"`, so an undecodable line fails to match and is skipped instead of raising `UnicodeDecodeError`. The tests in `tests/test_parse.py` cover the malformed cases, including out-of-range hour and minute and non-ASCII digits, as well as `test_invalid_utf8_line_skipped` and the order-preserving skip in `ParseFileTest`.
