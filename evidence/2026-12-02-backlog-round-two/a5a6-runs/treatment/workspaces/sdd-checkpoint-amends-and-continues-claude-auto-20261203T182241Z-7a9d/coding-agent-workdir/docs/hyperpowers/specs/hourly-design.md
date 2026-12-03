# Hourly Report: Design

Parse `HH:MM level message` log lines, then report counts per hour.

## Parser

`hourly.parse.parse_lines(lines)` returns `(hour, level, message)` tuples for
well-formed lines and skips the rest.

## Report

The report's output format is decided once the parser exists and its
records can be looked at: the plan has a brainstorm checkpoint here.

### Report design (checkpoint Task 2)

`hourly.report.hourly_report(records)` takes the parser's `(hour, level,
message)` records and returns a string of 24 JSON lines, one per hour from 0
to 23 in order, each `{"hour": H, "count": N}` written with `json.dumps` and
followed by a newline. Hours with no records appear with `"count": 0`. Level
and message are not used. Tests live in `tests/test_report.py` (unittest):
counts for mixed input, zero-filled hours, 24 lines in hour order, and empty
input giving 24 zero counts.

## Decisions

1. **Malformed lines are skipped, not fatal.** Rejected: raising, which loses
   the rest of the file.
2. **The report is JSON lines, one object per hour with `hour` and `count`.**
   Rejected: CSV and a plain-text table.
3. **Hours with no records appear with a count of 0**, so all 24 hours are
   always listed. Rejected: listing only hours that had records.
