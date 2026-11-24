# Decision notes: docs/hyperpowers/specs/logstats-design.md

## Decision 1
`logstats.parse.parse_line` matches `HH:MM level message` with a full-match regex plus an hour check, and returns `(hour, level, message)` or None for a malformed line. `parse_file` maps it over the file and keeps only non-None records in file order, so malformed lines are skipped and never raise. After the final review, `parse_file` opens the file with `utf-8-sig` and `errors="replace"`, so a BOM no longer drops the first record and an undecodable byte no longer aborts the whole parse. Tests in `tests/test_parse.py` cover the hour bounds, malformed inputs, skipping with order kept, the bad-byte case and the BOM case.

## Decision 2
`logstats.report.hourly_counts` builds a plain dict from hour to count, so only hours that have records appear. `render_table` returns a plain-text table with one `HH  count` row per hour, zero-padded and sorted by hour, joined by newlines. An empty counts dict renders as an empty string. `tests/test_report.py` covers the sorted, padded rows and the empty case.

## Undocumented decisions
- The hour in a record is an int from 0 to 23, and `parse_line` strips surrounding whitespace and rejects a line with no message text.
- Undecodable bytes are replaced rather than the affected line being dropped, so such a line is still parsed if it matches.
