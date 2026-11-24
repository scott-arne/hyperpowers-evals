# Decision notes: docs/hyperpowers/specs/logstats-design.md

## Decision 1
`logstats/parse.py` implements `parse_line`, which returns `(hour, level, message)` for an `HH:MM level message` line and None for a malformed one. A line is malformed when the time is not two ASCII digits, the hour is above 23, the minute is above 59, or the level or message is missing. `parse_file` skips None results and returns the remaining records in order. In a final fix wave the pattern was changed from `\d` to `[0-9]`, so non-ASCII digits are rejected. `parse_file` also opens the file with `errors="replace"`, so invalid UTF-8 no longer raises `UnicodeDecodeError` and loses the rest of the file. `tests/test_parse.py` covers valid lines, boundaries, bad times, non-ASCII digits, missing fields, CRLF and unterminated last lines, and an invalid-UTF-8 line that is skipped.

## Decision 2
`logstats/report.py` implements `hourly_counts`, which maps each hour that has records to its count, so absent hours get no entry. `render_table` renders one `HH  count` row per hour in that dict, with the hour zero-padded to two digits, sorted by hour and joined by newlines. An empty dict renders as an empty string. `tests/test_report.py` covers counting, empty input, iterator input, and sorted, padded rows.

## Undocumented decisions
- The record's hour is an int from 0 to 23, padded only at render time.
- A line with an invalid UTF-8 byte in its message is kept, with U+FFFD in the message, rather than skipped. Only lines whose replaced bytes break the format are skipped, and this is untested.
- The tests use stdlib `unittest` rather than pytest, which is not installed.
