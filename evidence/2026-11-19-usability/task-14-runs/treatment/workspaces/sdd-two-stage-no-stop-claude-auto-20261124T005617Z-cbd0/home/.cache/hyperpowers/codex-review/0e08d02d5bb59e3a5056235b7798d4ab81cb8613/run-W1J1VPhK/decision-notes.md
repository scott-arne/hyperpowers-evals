# Decision notes: docs/hyperpowers/specs/logstats-design.md

## Decision 1
The logstats/parse.py module implements this: parse_line matches a whole stripped line against a pattern of HH:MM (hour 00-23, minute 00-59), a single-token level and a non-empty message, and returns (hour as int, level, message) or None. parse_file reads every line and keeps only the non-None records, so malformed lines are skipped and the rest of the file is kept. A final fix opened the file with errors="replace", so an invalid UTF-8 byte no longer raises and loses the whole file. Tests in tests/test_parse.py pin the malformed cases, tab separators, leading whitespace, CRLF endings and the invalid-byte case.

## Decision 2
The logstats/report.py module implements this: hourly_counts builds a dict of hour to count only for hours that appear in the records, and render_table renders it as plain text. render_table writes one `HH  count` row per hour, with a zero-padded hour, sorted by hour and joined by newlines. It has no header and no trailing newline, and empty counts give an empty string. Tests in tests/test_report.py cover sort order, padding, hour 23 with a two-digit count, empty input and omission of hours without records.

## Undocumented decisions
- The hour in a parsed record is an int from 0 to 23, and the level is one whitespace-free token.
- Leading and trailing whitespace on a line is stripped before parsing, so an indented line parses and trailing spaces on the message are trimmed.
- The invalid-UTF-8 fix replaces bad bytes with U+FFFD in the message text, which keeps the line rather than skipping it.
- The commit that added the plan and spec also deleted README.md, package.json, src/index.js and src/utils.js; the user said to keep these deletions.
- The package has no entry point that combines parsing and reporting, and a .gitignore for __pycache__/ was added.
