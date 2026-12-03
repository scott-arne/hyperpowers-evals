# Hourly Report: Design

Parse `HH:MM level message` log lines, then report counts per hour.

## Parser

`hourly.parse.parse_lines(lines)` returns `(hour, level, message)` tuples for
well-formed lines and skips the rest.

## Report

The report's output format is decided once the parser exists and its
records can be looked at: the plan has a brainstorm checkpoint here.

### Report design (checkpoint Task 2)

`hourly.report.format_report(records)` takes `parse_lines` records
`(hour, level, message)` and returns one string of 24 JSON lines, one per
hour from 0 to 23 in ascending order, each ending in `\n`. Each line is an
object with exactly the keys `hour` (int) and `count` (int), for example
`{"hour": 9, "count": 3}`, serialized with the standard library `json`.
Records of every level count together. An hour with no records appears with
`"count": 0`, so empty input yields 24 zero lines. No command-line entry
point in this stage.

Tests (`tests/test_report.py`): counts per hour, zero-filled hours,
ascending order, each line valid JSON with exactly `hour` and `count`, and
empty input giving 24 zero lines.

## Decisions

1. **Malformed lines are skipped, not fatal.** Rejected: raising, which loses
   the rest of the file.
2. **The report is JSON lines, one object per hour.** Rejected: CSV and a
   plain-text table (chosen at the Task 2 checkpoint).
3. **Every hour 0-23 appears, with a count of 0 when empty.** Rejected:
   listing only hours with records (chosen at the Task 2 checkpoint).
