# Hourly Report: Design

Parse `HH:MM level message` log lines, then report counts per hour.

## Parser

`hourly.parse.parse_lines(lines)` returns `(hour, level, message)` tuples for
well-formed lines and skips the rest.

## Report

The report's output format is decided once the parser exists and its
records can be looked at: the plan has a brainstorm checkpoint here.

### Report design (checkpoint Task 2)

`hourly.report.hourly_report(records)` takes an iterable of
`(hour, level, message)` records (as produced by `parse_lines`) and returns a
string of exactly 24 JSON lines, one per hour from 0 to 23 in ascending order,
each `{"hour": H, "count": N}` serialized with the standard `json` module, the
last line ending in a newline. Hours with no records appear with `count` 0.
There is no command-line entry point. Files: `hourly/report.py`,
`tests/test_report.py` (unittest).

## Decisions

1. **Malformed lines are skipped, not fatal.** Rejected: raising, which loses
   the rest of the file.
2. **The report is JSON lines, one object per hour.** Rejected: CSV and a
   plain-text table, which suit people and spreadsheets less well than
   programs that consume the output.
3. **All 24 hours appear, with zero for hours without records.** Rejected:
   listing only hours seen, where a quiet hour shows only as a missing row.
