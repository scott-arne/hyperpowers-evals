# One record per line, `HH:MM level message`

- Status: accepted
- Spec: docs/hyperpowers/specs/logstats-design.md (decision 1)
- Recorded: 2026-11-23; notes from the branch diff by a subagent at finish; plan docs/hyperpowers/plans/logstats.md removed at finish

## Decision

**One record per line, `HH:MM level message`.** Malformed lines are
skipped. Rejected: raising on a malformed line, which loses the rest.

## What implementation changed

`logstats.parse.parse_line` matches `HH:MM level message` with a full-line regex (hour 00-23, minute 00-59) and returns `(hour, level, message)` with hour as an int, or None for a malformed line. `parse_file` runs `parse_line` over each line and keeps only the non-None records, in order. After the final review, `parse_file` opens the file as UTF-8 with `errors="replace"`, so a non-UTF-8 byte no longer raises and loses the whole file. A bad byte in the message becomes U+FFFD and the line still parses. A bad byte that breaks the line format makes that line malformed, and it is skipped. `tests/test_parse.py` covers both cases, along with malformed lines and CRLF endings.
