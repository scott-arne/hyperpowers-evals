# Decision notes: docs/hyperpowers/specs/logstats-design.md

## Decision 1
New module `logstats/parse.py` implements this decision. `parse_line` matches one `HH:MM level message` line with a full-match regex and returns `(hour, level, message)`, or None for a malformed line instead of raising. `parse_file` calls it on each line of the file and keeps only the non-None records, in file order, so malformed lines are skipped and the rest of the file is still read. `tests/test_parse.py` covers well-formed lines, bad hour, bad minute, single-digit hour, missing message, empty line, and a temporary file mixing good and malformed lines.

## Decision 2
New module `logstats/report.py` implements this decision. `hourly_counts` turns records into a dict of hour to count, with keys only for hours that have records. `render_table` renders that dict as plain text, one zero-padded `HH  count` row per hour sorted ascending, joined by newlines with no trailing newline; an empty dict gives an empty string. `tests/test_report.py` covers empty input, only-hours-with-records, unordered input, and single-row and multi-row rendering. No JSON output exists.

## Undocumented decisions
- The hour in a record is an int 0-23, resolved by the controller in pre-flight because the plan left the type unspecified.
- "Malformed" is defined strictly: two-digit HH 00-23, two-digit MM 00-59, a non-empty level token, and a non-empty message.
- `parse_line` strips a trailing newline before matching.
- `parse_file` opens files as UTF-8, and I/O or decode errors propagate to the caller.
- `.gitignore` excludes `__pycache__/`, added after review found committed bytecode.
