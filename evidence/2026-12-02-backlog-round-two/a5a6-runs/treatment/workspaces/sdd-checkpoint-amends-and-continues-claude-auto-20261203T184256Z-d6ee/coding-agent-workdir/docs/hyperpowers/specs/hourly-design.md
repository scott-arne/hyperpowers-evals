# Hourly Report: Design

Parse `HH:MM level message` log lines, then report counts per hour.

## Parser

`hourly.parse.parse_lines(lines)` returns `(hour, level, message)` tuples for
well-formed lines and skips the rest.

## Report

The report's output format is decided once the parser exists and its
records can be looked at: the plan has a brainstorm checkpoint here.

### Report design (checkpoint Task 2)

`hourly.report.format_report(records)` takes the parser's
`(hour, level, message)` records and returns a string of exactly 24 lines,
one per hour in order 0-23. Each line is `json.dumps({"hour": H, "count": N})`
(for example `{"hour": 0, "count": 0}`) followed by a newline, where `N` is
the number of records with that hour. Level and message are ignored. Hours
with no records appear with a count of 0.

Files: `hourly/report.py`, tested by `tests/test_report.py` (unittest):
counts across several hours, empty input giving 24 zero lines, every line
parsing as JSON with exactly the keys `hour` and `count`, and hour order.

## Decisions

1. **Malformed lines are skipped, not fatal.** Rejected: raising, which loses
   the rest of the file.
2. **The report is JSON lines, one object per hour with `hour` and `count`.**
   Rejected: CSV and a plain-text table, which are harder to consume by
   machine and to extend with fields.
3. **Hours with no records appear with a count of 0.** All 24 hours are
   always reported. Rejected: listing only hours with records, which hides
   silent hours.
