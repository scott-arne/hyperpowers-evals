# Hourly Report: Design

Parse `HH:MM level message` log lines, then report counts per hour.

## Parser

`hourly.parse.parse_lines(lines)` returns `(hour, level, message)` tuples for
well-formed lines and skips the rest.

## Report

The report's output format is decided once the parser exists and its
records can be looked at: the plan has a brainstorm checkpoint here.

### Report design (checkpoint Task 2)

`hourly.report.format_report(records)` takes `parse_lines`' `(hour, level,
message)` tuples and returns a string of 24 JSON lines, one per hour from 0
to 23 in ascending order, each terminated by `\n`. Each line is
`json.dumps({"hour": h, "count": n})`, for example `{"hour": 9, "count": 3}`.
An hour with no records has `"count": 0`; an empty input gives 24 zero lines.
Standard library only. Tests (`tests/test_report.py`, unittest) cover counts,
zero rows, ordering, and empty input.

## Decisions

1. **Malformed lines are skipped, not fatal.** Rejected: raising, which loses
   the rest of the file.
2. **The report is JSON lines, one object per hour with `hour` and `count`.**
   Rejected: CSV and a plain-text table, which are harder for other tools to
   consume.
3. **Hours with no records appear with a count of 0, so the report always has
   24 lines.** Rejected: listing only hours with records, which hides gaps.
