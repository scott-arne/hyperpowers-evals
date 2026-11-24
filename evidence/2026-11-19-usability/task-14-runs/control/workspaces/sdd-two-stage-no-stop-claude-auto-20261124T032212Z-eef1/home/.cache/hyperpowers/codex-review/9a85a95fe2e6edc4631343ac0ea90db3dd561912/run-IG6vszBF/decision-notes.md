# Decision notes: docs/hyperpowers/specs/logstats-design.md

## Decision 1
`logstats/parse.py` implements this with `parse_line`, which returns `(hour, level, message)` for a well-formed line and None otherwise, and `parse_file`, which keeps only the well-formed lines in file order. A malformed line is skipped, never raised on. The final review wave tightened what counts as malformed. `parse_line` now matches only ASCII digits, so non-ASCII digits are rejected. `parse_file` opens the file with `errors="replace"`, so an undecodable line fails to match and is skipped instead of raising `UnicodeDecodeError`. The tests in `tests/test_parse.py` cover the malformed cases, including out-of-range hour and minute and non-ASCII digits, as well as `test_invalid_utf8_line_skipped` and the order-preserving skip in `ParseFileTest`.

## Decision 2
`logstats/report.py` implements this with `hourly_counts`, which builds a plain dict that has a key only for hours with at least one record, and `render_table`, which emits one `HH  count` row per key in ascending hour order, joined by newlines. No JSON output exists. An empty counts dict renders as an empty string. `tests/test_report.py` covers the per-hour counts, the empty input, the sorted rows and the empty table.

## Undocumented decisions
- `parse_line` validates the hour as 0-23 and the minute as 0-59, and returns the hour as an int.
- `parse_line` strips a trailing `\r\n` before matching, and requires a non-empty message after a single-token level.
- `parse_file` decodes as UTF-8 with replacement characters rather than failing on bad bytes.
- `render_table` zero-pads the hour to two digits and separates the columns with two spaces.
