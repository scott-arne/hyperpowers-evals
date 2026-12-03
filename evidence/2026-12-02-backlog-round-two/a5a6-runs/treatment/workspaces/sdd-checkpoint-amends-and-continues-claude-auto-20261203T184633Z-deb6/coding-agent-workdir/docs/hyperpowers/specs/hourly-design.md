# Hourly Report: Design

Parse `HH:MM level message` log lines, then report counts per hour.

## Parser

`hourly.parse.parse_lines(lines)` returns `(hour, level, message)` tuples for
well-formed lines and skips the rest.

## Report

The report's output format is decided once the parser exists and its
records can be looked at: the plan has a brainstorm checkpoint here.

### Report design (checkpoint Task 2)

`hourly/report.py` provides two functions over the parser's
`(hour, level, message)` records:

- `hourly_counts(records)` returns a list of 24 ints, index = hour, value =
  number of records in that hour.
- `format_report(records)` returns a string of exactly 24 JSON lines, in hour
  order 0-23, each `{"hour": H, "count": N}` written with `json.dumps` and
  ending in `\n`. Hours with no records appear with `"count": 0`.

Tests in `tests/test_report.py` (unittest): counts from mixed hours, all 24
lines present with zeros, hour order, empty input giving 24 zero lines, and
every line parsing back with `json.loads`. No CLI or entry point.

## Decisions

1. **Malformed lines are skipped, not fatal.** Rejected: raising, which loses
   the rest of the file.
2. **The report is JSON lines, one object per hour.** Rejected: CSV and a
   plain-text table, both offered at the checkpoint.
3. **All 24 hours appear, with zero counts for empty hours.** Rejected: only
   hours seen in the input, where a missing hour is easy to overlook.
