# Decision notes: docs/hyperpowers/specs/logstats-design.md

## Decision 1
The logstats.parse module implements this: parse_line matches a whole line against one regular expression for `HH:MM level message`, with hour 00-23 and minute 00-59, and returns an (hour, level, message) tuple with the hour kept as a two-digit string, or None for a malformed line. parse_file returns the records of every well-formed line in order and drops malformed lines, so one bad line never loses the rest. After the final review, parse_file opens the file as utf-8-sig with errors="replace", so a leading BOM does not drop the first record and invalid bytes do not abort the parse. The tests in test_parse cover valid lines, the hour and minute boundaries, a list of malformed shapes, skipping malformed lines while keeping order, invalid bytes, and a leading BOM.

## Decision 2
The logstats.report module implements this: hourly_counts builds a dict from hour string to record count, so only hours that have records appear. render_table returns a plain-text string with one `HH  count` row per hour, joined by newlines and sorted by hour, and returns an empty string for empty counts. The tests in test_report cover per-hour counts, empty input, hour ordering, and the empty table. No JSON output was added.

## Undocumented decisions
- parse_file decodes with errors="replace" and utf-8-sig, so invalid bytes and a leading BOM are tolerated; no decision item covers file encoding.
- A record's message must start with a non-whitespace character and the level must be a single non-space token, so a line with an empty message or a doubled space after the time is treated as malformed.
- The hour is carried as a zero-padded string, not an integer.
