# Decision notes: docs/hyperpowers/specs/logstats-design.md

## Decision 1
The logstats.parse module implements this with parse_line, which splits a line into at most three whitespace-separated fields and returns (hour, level, message) with hour as an int 0-23. It returns None when the line has fewer than three fields or the time is not two-digit HH:MM within range. parse_file maps parse_line over the file and drops the None results, so malformed lines are skipped and the other lines are kept. After the final review, parse_file opens the file as UTF-8 with errors="replace", so an undecodable byte no longer loses the rest of the file. Tests in tests/test_parse.py cover valid, malformed, boundary, skip-and-keep-order and undecodable-byte cases.

## Decision 2
The logstats.report module implements this with hourly_counts, which builds a dict of hour to record count containing only hours that have records. render_table returns a plain-text table with one `HH  count` row per hour, in sorted hour order, with the hour zero-padded to two digits. Rows are joined by newlines, and an empty counts dict renders as an empty string. Tests in tests/test_report.py cover counting, sorting and padding, the empty case, and an end-to-end path from parse_file to the table.

## Undocumented decisions
- The hour is represented as an int 0-23, resolved during the pre-flight scan because the plan left its type unspecified.
- Lines with an out-of-range hour or minute (such as 24:00 or 12:60) are treated as malformed and skipped.
- parse_line splits on any whitespace, so tabs are accepted as field separators; this was noted as a deferred minor.
- Tests use unittest rather than pytest because pytest is not installed.
- A .gitignore containing `__pycache__/` was added, outside the plan's file lists.
