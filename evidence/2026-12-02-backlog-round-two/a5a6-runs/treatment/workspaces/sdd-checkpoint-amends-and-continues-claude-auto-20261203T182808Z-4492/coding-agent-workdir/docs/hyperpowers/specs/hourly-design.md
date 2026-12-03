# Hourly Report: Design

Parse `HH:MM level message` log lines, then report counts per hour.

## Parser

`hourly.parse.parse_lines(lines)` returns `(hour, level, message)` tuples for
well-formed lines and skips the rest.

## Report

The report's output format is decided once the parser exists and its
records can be looked at: the plan has a brainstorm checkpoint here.

### Report design (checkpoint Task 2)

`hourly.report.report_lines(records)` takes the `(hour, level, message)`
tuples from `parse_lines` and yields one JSON string per hour, for all 24
hours from 0 to 23 in ascending order: `{"hour": 9, "count": 2}`. Hours with
no records yield `{"hour": 10, "count": 0}`. Tests in `tests/test_report.py`
cover counting, zero-count hours, ordering, and empty input.

## Decisions

1. **Malformed lines are skipped, not fatal.** Rejected: raising, which loses
   the rest of the file.
2. **The report is JSON lines, one object per hour.** Rejected: CSV and a
   plain-text table, which are harder for other tools to consume.
3. **All 24 hours appear, empty hours with a count of 0.** Rejected: only
   hours with records, which hides gaps; filling only between the first and
   last hour, which makes the row count vary between days.
