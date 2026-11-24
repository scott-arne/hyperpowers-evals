# Decision notes: docs/hyperpowers/specs/logstats-design.md

## Decision 1
New `logstats/parse.py`: `parse_line` matches one `HH:MM level message` line with a regex and returns `(hour, level, message)`, or None when the line is malformed. `parse_file` maps `parse_line` over the file and drops the None results, so malformed lines are skipped and the rest of the file is still read. `tests/test_parse.py` covers well-formed, multi-word message, midnight and many malformed shapes, plus a temporary-file test showing malformed lines are skipped in file order.

## Decision 2
New `logstats/report.py`: `hourly_counts` builds a dict of hour to count only for hours that appear in the records, so hours without records never get a row. `render_table` emits one zero-padded `HH  count` row per hour, sorted by hour and joined by newlines. `tests/test_report.py` checks the counts, the sorted two-row table and the empty cases.

## Undocumented decisions
- `parse_line` also rejects out-of-range times (hour above 23 or minute above 59) as malformed, and requires two-digit hour and minute.
- `parse_line` returns the hour as an int, and `hourly_counts` keys on that int; `render_table` zero-pads it.
- `parse_file` opens files as UTF-8 and lets a `UnicodeDecodeError` propagate on invalid bytes instead of skipping the line.
- `render_table` returns an empty string for empty counts.
- A `.gitignore` entry for `__pycache__/` and an empty `tests/__init__.py` were added outside the plan's file lists.
