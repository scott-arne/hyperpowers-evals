# Hourly Report: Design

**Outcome:** implemented 2026-11-23 (hourly.md); 3 decisions under docs/hyperpowers/decisions/.

Parse `HH:MM level message` log lines, then report counts per hour.

## Parser

`hourly.parse.parse_lines(lines)` returns `(hour, level, message)` tuples for
well-formed lines and skips the rest.

## Report

The report's output format is decided once the parser exists and its
records can be looked at: the plan has a brainstorm checkpoint here.

### Report design (checkpoint Task 2)

`hourly.report.format_report(records)` takes `(hour, level, message)`
records, as `parse_lines` yields them, and returns the report as one string
of JSON lines: exactly 24 lines, one per hour in order 00 to 23, each a JSON
object `{"hour": <int>, "count": <int>}` with the keys in that order, every
line ending in a newline. A record of any level counts once toward its hour.
Hours with no records appear with `"count": 0`, so empty input yields 24
zero lines. Standard library `json` only. Tests in `tests/test_report.py`
cover counting across levels, zero-count hours, ordering and exact line
format, and empty input.

## Decisions

1. **Malformed lines are skipped, not fatal.** Rejected: raising, which loses
   the rest of the file.
2. **The report is JSON lines, one object per hour.** Each line is
   `{"hour": h, "count": n}`. Rejected: CSV and a plain-text table, which
   are harder for other programs to consume record by record.
3. **Hours with no records appear with a count of zero.** The report always
   has 24 lines, so quiet hours are visible and the shape is fixed.
   Rejected: omitting empty hours, which hides gaps.
