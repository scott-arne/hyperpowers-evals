# Decision notes: docs/hyperpowers/specs/logstats-design.md

## Decision 1
`logstats/parse.py` adds `parse_line`, which splits `HH:MM level message` on single spaces and returns `(hour, level, message)` with hour as an int, or None for a malformed line. Malformed means a bad time (not two ASCII digits, a colon, two ASCII digits, with hour at most 23 and minute at most 59), a missing level, or an empty message. `parse_file` reads the file and keeps only the records `parse_line` accepts, in file order, so no malformed line raises or stops the read. A final fix wave made `parse_file` open the file with `utf-8-sig` and `errors="replace"`, so a BOM or undecodable bytes no longer raise `UnicodeDecodeError`. `tests/test_parse.py` pins these cases, including skipping malformed lines in a file and the BOM and undecodable-byte file. A double space after the time is rejected, and the deferred-minor ledger line notes that no test pinned multi-space separator rejection; the final test file does include a double-space case.

## Decision 2
`logstats/report.py` adds `hourly_counts`, which returns a dict of hour to count containing only hours that have at least one record. It also adds `render_table`, which returns plain text with one `HH  count` row per hour, zero-padded, in ascending hour order, joined by newlines with no header or trailing newline. An empty counts dict renders as an empty string. `tests/test_report.py` covers empty input, hours with records only, row format, and ordering.

## Undocumented decisions
- Hours are ints (0-23) throughout, shared between the parser and the report.
- `render_table` has no header row and no trailing newline.
- A line whose message is empty or only whitespace is treated as malformed.
- Commit 99967c2 on the branch deletes `README.md`, `package.json` and `src/*.js`; the ledger flagged this to the human.
