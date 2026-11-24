# Decision notes: docs/hyperpowers/specs/logstats-design.md

## Decision 1
`logstats.parse.parse_line` matches `HH:MM level message` with a full-line regex (hour 00-23, minute 00-59) and returns `(hour, level, message)` with hour as an int, or None for a malformed line. `parse_file` runs `parse_line` over each line and keeps only the non-None records, in order. After the final review, `parse_file` opens the file as UTF-8 with `errors="replace"`, so a non-UTF-8 byte no longer raises and loses the whole file. A bad byte in the message becomes U+FFFD and the line still parses. A bad byte that breaks the line format makes that line malformed, and it is skipped. `tests/test_parse.py` covers both cases, along with malformed lines and CRLF endings.

## Decision 2
`logstats.report.hourly_counts` maps each hour that has records to its count, so hours with no records are absent. `render_table` returns plain text with one zero-padded `HH  count` row per hour in ascending order, joined by newlines with no trailing newline. An empty counts dict renders as an empty string. `tests/test_report.py` covers padding, ordering, the empty case and the single-row case. No JSON output exists.

## Undocumented decisions
- The regex uses `\d` for the hour and minute digits, so non-ASCII digits are accepted. This was deferred as a minor review finding.
- The message group `(.+)` accepts a whitespace-only message. This was deferred as a minor review finding.
- Hour is represented as an int 0-23 in records and in the counts dict. The controller set this in pre-flight because the plan left it unspecified.
