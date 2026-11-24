# Hourly Report: Design

**Outcome:** implemented 2026-11-23 (hourly.md); 3 decisions under docs/hyperpowers/decisions/.

Parse `HH:MM level message` log lines, then report counts per hour.

## Parser

`hourly.parse.parse_lines(lines)` returns `(hour, level, message)` tuples for
well-formed lines and skips the rest.

## Report

`hourly.report.report_lines(records)` takes the `(hour, level, message)`
tuples from `parse_lines` and returns JSON lines: exactly 24 strings, one per
hour 0 through 23 in ascending order, each `{"hour": <h>, "count": <n>}`
(`json.dumps` of a dict with keys `hour` and `count`). `count` is the number of
records in that hour across all levels; an hour with no records has count 0.
No CLI and no file I/O.

## Decisions

1. **Malformed lines are skipped, not fatal.** Rejected: raising, which loses
   the rest of the file.
2. **The report is JSON lines, one object per hour with `hour` and `count`.**
   Rejected: a plain-text table and CSV; the output is meant for other
   programs, and JSON lines can take new fields later without breaking readers.
3. **Hours with no records appear with count 0.** Rejected: omitting them;
   readers always get 24 rows, and quiet hours stay visible.
