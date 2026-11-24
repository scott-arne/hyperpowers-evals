# Decision notes: docs/hyperpowers/specs/logstats-design.md

## Decision 1
The logstats.parse module implements this with parse_line, which matches a whole line as `HH:MM level message` and returns (hour, level, message), or None for a malformed line. parse_line also returns None for an hour above 23 or a minute above 59. parse_file reads the file in binary mode, decodes each line as UTF-8, and skips both malformed and undecodable lines, so one bad line never loses the rest of the file. A final fix wave added the undecodable-line skip and made extra spaces after the level stay out of the message. Tests in tests/test_parse.py cover valid lines, boundary values, malformed lines, extra spaces, skipped lines in file order, and an undecodable line.

## Decision 2
The logstats.report module implements this. hourly_counts returns a dict of hour to count that has keys only for hours present in the records. render_table emits one zero-padded `HH  count` row per hour, sorted by hour, each newline-terminated, and returns an empty string for no counts. Tests in tests/test_report.py cover empty input, counting, sorting and zero padding, and a single row.

## Undocumented decisions
- Hours are stored as ints, and parse_line takes the hour from the first two digits of the time and ignores the minute apart from range validation.
- parse_line strips leading and trailing whitespace before matching, so a line with leading whitespace is accepted. This was reviewed and dismissed as lenient parsing.
- parse_file reads in binary mode and iterates by line, so a lone carriage return no longer splits records. Files with classic Mac line endings now yield no records.
