# Decision notes: docs/hyperpowers/specs/logstats-design.md

## Decision 1
The logstats.parse module implements this: parse_line matches `HH:MM level message` with a regular expression, checks hour at most 23 and minute at most 59, and returns None for a malformed line. parse_file reads a file line by line and keeps only the records parse_line accepts, so malformed lines are skipped and the rest of the file is kept. After the final review, parse_file opens the file as UTF-8 with replacement, so an undecodable byte no longer raises and loses the file. Tests in tests/test_parse.py cover boundaries, out-of-range values, missing parts, skipped malformed lines in order, and an undecodable byte.

## Decision 2
The logstats.report module implements this: hourly_counts builds a dict of hour to count, with hours that have no records absent. render_table returns one zero-padded `HH  count` row per present hour in ascending order, with no header and no trailing newline. tests/test_report.py covers empty input, per-hour counts, absent hours, and row ordering and padding.

## Undocumented decisions
- Hour is represented as an int from 0 to 23 in parsed records and in the counts dict.
- A line with a whitespace-only message is accepted by parse_line, and non-ASCII digits are accepted in the time fields; both were left as deferred minors.
- An empty counts dict renders as an empty string.
