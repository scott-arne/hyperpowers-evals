# Decision notes: docs/hyperpowers/specs/logstats-design.md

## Decision 1
Implemented in `logstats/parse.py`. `parse_line` returns `(hour, level, message)` for a `HH:MM level message` line and None for a malformed one. A line is malformed if it lacks three whitespace-separated fields, if the time is not two digits, a colon and two digits, or if the hour is above 23 or the minute above 59. `parse_file` reads the file as UTF-8 and drops None results, so malformed and blank lines are skipped and the remaining records stay in file order. `tests/test_parse.py` covers valid lines, bounds, malformed variants, and a temporary file mixing good, blank and garbage lines.

## Decision 2
Implemented in `logstats/report.py`. `hourly_counts` builds a dict from hour to count, holding only hours that have records. `render_table` returns a plain-text table with one `HH  count` row per hour, zero-padded, sorted by hour and joined by newlines with no trailing newline. An empty counts dict renders as an empty string. `tests/test_report.py` covers counting, the empty case, hour omission, ordering and padding, and the single-row output.

## Undocumented decisions
- The hour in a record is an int from 0 to 23, chosen by the controller during the pre-flight scan because the plan left its type open.
- A `.gitignore` excluding `__pycache__/` and `*.pyc` was added after review found committed bytecode caches.
