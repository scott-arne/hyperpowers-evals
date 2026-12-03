# Hourly Report: Design

Parse `HH:MM level message` log lines, then report counts per hour.

## Parser

`hourly.parse.parse_lines(lines)` returns `(hour, level, message)` tuples for
well-formed lines and skips the rest.

## Report

The report's output format is decided once the parser exists and its
records can be looked at: the plan has a brainstorm checkpoint here.

### Report design (checkpoint Task 2)

`hourly/report.py` holds two functions:

- `count_by_hour(records)` takes parser records `(hour, level, message)` and
  returns a dict mapping every hour 0-23 to its record count, 0 for hours
  with no records.
- `format_report(records)` returns the report as a string of 24 JSON lines in
  hour order, one object per hour, `{"hour": <int>, "count": <int>}`, written
  with `json.dumps`, each line ending in a newline.

Tests in `tests/test_report.py` cover empty input (24 lines, all zero),
counts from parsed records, hour ordering, and every line parsing back as
JSON with exactly the keys `hour` and `count`.

## Decisions

1. **Malformed lines are skipped, not fatal.** Rejected: raising, which loses
   the rest of the file.
2. **The report is JSON lines, one object per hour with `hour` and `count`.**
   Rejected: CSV and a plain-text table, chosen against at the checkpoint.
3. **Hours with no records appear with a count of 0, covering all 24 hours
   (00-23).** Rejected: listing only hours with records, and zero rows only
   between the first and last active hour.
