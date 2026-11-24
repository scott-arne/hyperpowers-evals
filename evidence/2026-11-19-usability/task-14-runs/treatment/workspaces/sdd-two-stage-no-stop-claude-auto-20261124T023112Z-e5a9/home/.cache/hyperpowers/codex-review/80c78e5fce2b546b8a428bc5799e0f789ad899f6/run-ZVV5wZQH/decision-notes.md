# Decision notes: docs/hyperpowers/specs/logstats-design.md

## Decision 1
The logstats/parse.py module implements this: parse_line matches `HH:MM level message` with an ASCII-digit regex (hour at most 23, minute at most 59) and returns None for a malformed line. parse_file reads a file and returns the records of well-formed lines in file order, skipping the rest. After the final review, parse_file opens the file as utf-8-sig with errors="replace", so an invalid byte or a leading BOM no longer loses a line or the whole file. tests/test_parse.py covers boundaries, malformed lines, non-ASCII digits, CRLF endings, invalid bytes and the BOM.

## Decision 2
The logstats/report.py module implements this: hourly_counts builds a dict from hour to count, holding only hours that have records. render_table returns a plain-text string with one `HH  count` row per hour in sorted order, the hour zero-padded to two digits, joined by newlines with no trailing newline. An empty counts dict renders as an empty string. tests/test_report.py covers both functions and an end-to-end test from a log file through parse_file, hourly_counts and render_table.

## Undocumented decisions
- The hour is an int from 0 to 23 in records and counts, and is rendered with two-digit zero padding.
- A line whose message is empty or only whitespace is treated as malformed. The message keeps any other inner or trailing whitespace unchanged.
- The tests use unittest, run with python3 -m unittest, because pytest is not available on the host.
