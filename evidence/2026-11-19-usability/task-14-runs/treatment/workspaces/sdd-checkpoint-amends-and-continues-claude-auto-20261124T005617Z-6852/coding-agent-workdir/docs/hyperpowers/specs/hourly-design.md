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

`hourly/report.py` provides:

- `hourly_counts(records)`: takes `(hour, level, message)` records from
  `parse_lines` and returns a list of 24 ints, the record count for each hour
  0-23. All levels are counted together.
- `format_report(records)`: returns the report as a string of exactly 24 JSON
  lines, one per hour in order 0-23, each `{"hour": <int>, "count": <int>}`
  produced by `json.dumps` and terminated by `\n`. Hours with no records
  appear with `"count": 0`.

There is no per-level breakdown and no CLI wiring. Tests (`tests/test_report.py`,
unittest): empty input yields 24 zero-count lines; counts land in the right
hours; lines are ordered 0-23; each line parses as JSON with exactly the keys
`hour` and `count`.

## Decisions

1. **Malformed lines are skipped, not fatal.** Rejected: raising, which loses
   the rest of the file.
2. **The report is JSON lines, one object per hour with `hour` and `count`.**
   Rejected: CSV and a plain-text table, which are harder for programs to
   consume and extend.
3. **Hours with no records appear with a count of 0.** All 24 hours are always
   emitted, so gaps stay visible and the shape is fixed. Rejected: omitting
   empty hours.
