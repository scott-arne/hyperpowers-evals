# Decision notes: docs/hyperpowers/specs/logstats-design.md

## Decision 1
`logstats.parse.parse_line` matches `HH:MM level message` with a full-line regex and returns `(hour, level, message)` with an integer hour, or None for a malformed line. `parse_file` returns one record per well-formed line in file order and skips the rest. It opens the file as UTF-8 with `errors="replace"`, so an undecodable byte no longer raises and the other records survive. Tests in `tests/test_parse.py` cover the malformed-line cases, the skip-in-order behavior, and the invalid-UTF-8 case.

## Decision 2
`logstats.report.hourly_counts` maps each hour that has records to its count, so hours without records get no entry. `render_table` emits one `HH  count` row per hour, with the hour zero-padded and sorted ascending. It has no header and no trailing newline, and an empty dict gives an empty string. Tests in `tests/test_report.py` cover these cases.

## Undocumented decisions
- The hour is an integer in records and counts, and `render_table` zero-pads it to two digits.
- A line is well-formed only when the hour is 00-23, the minute is 00-59, and the level and message are non-empty. A message that is empty or whitespace-only is malformed.
- Invalid UTF-8 bytes are replaced with U+FFFD rather than causing the line or file to be dropped.
- Tests use stdlib `unittest` because pytest is not installed.
