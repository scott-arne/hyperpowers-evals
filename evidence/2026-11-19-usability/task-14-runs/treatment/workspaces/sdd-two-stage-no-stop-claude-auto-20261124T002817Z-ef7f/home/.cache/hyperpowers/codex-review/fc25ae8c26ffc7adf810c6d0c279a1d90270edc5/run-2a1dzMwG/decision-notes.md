# Decision notes: docs/hyperpowers/specs/logstats-design.md

## Decision 1
Implemented in `logstats/parse.py`: `parse_line` matches `HH:MM level message` with a full-line regex, returns `(hour, level, message)` with hour as an int, and returns None for a malformed line. It also returns None when the hour is above 23 or the minute above 59, which the decision did not state. `parse_file` skips None records, so a malformed line never raises and never loses the rest. A final review found that strict default decoding would raise `UnicodeDecodeError` on one bad byte and lose the whole file, which breached this decision. The fix opens the file with `encoding="utf-8", errors="replace"`, covered by `test_undecodable_bytes_do_not_lose_other_records`. Two minor review findings were dismissed, with no reason given: `\d` also matches non-ASCII digits, and CRLF stripping in `parse_line` has no test.

## Decision 2
Implemented in `logstats/report.py`: `hourly_counts` maps hour to count and includes only hours that have records. `render_table` returns plain text with one `HH  count` row per hour, with the hour zero-padded and rows in ascending order. The plan left the format open, so execution settled it as no header, rows joined by newline with no trailing newline, and an empty string for empty counts. `tests/test_report.py` covers each of these.

## Undocumented decisions
- Hour is represented as an int from 0 to 23 throughout, which the spec did not state and the controller resolved during pre-flight.
- Out-of-range times such as `24:00` or `12:60` count as malformed and are skipped.
- Tests use `unittest` rather than pytest because pytest was not installed.
