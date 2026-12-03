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

- `hourly_counts(records)` takes the parser's `(hour, level, message)` records
  and returns a list of 24 ints, where index `h` is the number of records in
  hour `h`.
- `format_report(records)` returns the report as one string of JSON lines:
  24 lines, hours 0 to 23 in order, each `json.dumps({"hour": h, "count": n})`
  with int values, every line ending in `\n`.

Tests in `tests/test_report.py` cover: empty input gives 24 zero-count lines,
counts land in the right hours, and each line parses as JSON with exactly the
keys `hour` and `count`. The existing entry point is not changed.

## Decisions

1. **Malformed lines are skipped, not fatal.** Rejected: raising, which loses
   the rest of the file.
2. **The report is JSON lines, one object per hour.** Each line is
   `{"hour": H, "count": N}`. Rejected: CSV and a plain-text table, because
   JSON lines is easiest for other tools to consume.
3. **Hours with no records appear with a count of 0.** The report always has
   24 lines. Rejected: listing only the hours seen, which hides quiet hours.
