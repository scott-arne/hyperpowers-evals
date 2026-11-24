# One record per line, `HH:MM level message`

- Status: accepted
- Spec: docs/hyperpowers/specs/logstats-design.md (decision 1)
- Recorded: 2026-11-23; notes from the branch diff by a subagent at finish; plan docs/hyperpowers/plans/logstats.md removed at finish

## Decision

**One record per line, `HH:MM level message`.** Malformed lines are
skipped. Rejected: raising on a malformed line, which loses the rest.

## What implementation changed

Implemented in `logstats/parse.py`: `parse_line` matches `HH:MM level message` with a full-line regex, returns `(hour, level, message)` with hour as an int, and returns None for a malformed line. It also returns None when the hour is above 23 or the minute above 59, which the decision did not state. `parse_file` skips None records, so a malformed line never raises and never loses the rest. A final review found that strict default decoding would raise `UnicodeDecodeError` on one bad byte and lose the whole file, which breached this decision. The fix opens the file with `encoding="utf-8", errors="replace"`, covered by `test_undecodable_bytes_do_not_lose_other_records`. Two minor review findings were dismissed, with no reason given: `\d` also matches non-ASCII digits, and CRLF stripping in `parse_line` has no test.
