# Decision notes: docs/hyperpowers/specs/logstats-design.md

## Decision 1
The `logstats.parse` module implements this: `parse_line` returns `(hour, level, message)` for a `HH:MM level message` line and None for a malformed one, and `parse_file` skips the None results and keeps file order. The hour is resolved as an int from 0 to 23, which the plan left as `HH`. `parse_line` also accepts one-digit hour or minute values such as `9:15`, which is looser than `HH:MM`. `parse_file` opens the file as UTF-8, so a non-UTF-8 byte raises `UnicodeDecodeError` and loses the remaining lines. A whitespace-only message after the level is rejected, and no test covers it. Tests in `tests/test_parse.py` cover valid, malformed and file cases.

## Decision 2
The `logstats.report` module implements this: `hourly_counts` returns a dict of hour to count that holds only hours with records, and `render_table` renders one `HH  count` row per hour. `render_table` zero-pads the hour, sorts rows by hour, has no header, joins rows with newlines with no trailing newline, and returns an empty string for empty counts. These format details were resolved during execution because the plan did not fix them. Tests in `tests/test_report.py` cover out-of-order input, empty input and a single row.

## Undocumented decisions
- The hour is carried as an int from 0 to 23 through `parse_line`, `hourly_counts` and `render_table`, and is zero-padded only at render time.
- A `.gitignore` for `__pycache__/` and `*.pyc` was added, and the committed bytecode was untracked, after review.
