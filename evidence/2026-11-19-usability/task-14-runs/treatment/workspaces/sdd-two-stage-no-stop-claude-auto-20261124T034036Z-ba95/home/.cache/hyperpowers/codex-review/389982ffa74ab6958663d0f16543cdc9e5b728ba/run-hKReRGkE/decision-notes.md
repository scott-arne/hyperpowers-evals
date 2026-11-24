# Decision notes: docs/hyperpowers/specs/logstats-design.md

## Decision 1
`logstats/parse.py` implements `parse_line`, which returns `(hour, level, message)` for a `HH:MM level message` line and None otherwise, and `parse_file`, which drops the None results and keeps the rest in order. Malformed covers a non-matching shape, an hour above 23, a minute above 59 and a single-digit hour. After the final review, `parse_file` also opens the file with `utf-8-sig` and `errors="replace"`, so a bad byte or a leading BOM does not lose the file or its first record. `tests/test_parse.py` covers valid, malformed, skipped-line, empty-file, bad-byte and BOM cases, and `tests/test_end_to_end.py` covers a file with a garbage line and an out-of-range hour.

## Decision 2
`logstats/report.py` implements `hourly_counts`, which builds a dict of hour to count from only the hours that appear in the records, and `render_table`, which emits one `HH  count` row per hour. Rows are zero-padded, sorted by hour and joined by newlines with no trailing newline, and an empty dict renders as an empty string. `tests/test_report.py` pins the exact output and the absence of rows for hours with no records.

## Undocumented decisions
- The hour in a record is an `int`, which `render_table` zero-pads for display.
- `parse_file` tolerates undecodable bytes by replacing them and strips a UTF-8 BOM, rather than raising on a bad file.
