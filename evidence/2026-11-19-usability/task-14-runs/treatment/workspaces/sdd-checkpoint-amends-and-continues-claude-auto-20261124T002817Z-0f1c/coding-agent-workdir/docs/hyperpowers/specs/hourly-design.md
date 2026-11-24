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

`hourly/report.py` provides two functions:

- `count_by_hour(records)` takes `parse_lines` output and returns a list of
  24 counts, indexed by hour (0-23). Hours with no records count zero.
- `to_json_lines(counts)` returns 24 lines in hour order, each the
  `json.dumps` of `{"hour": <int>, "count": <int>}` (for example
  `{"hour": 9, "count": 3}`), each line newline-terminated.

Tests in `tests/test_report.py` cover zero-filled hours, counting, the exact
JSON line format, and `parse_lines` feeding the report end to end.

## Decisions

1. **Malformed lines are skipped, not fatal.** Rejected: raising, which loses
   the rest of the file.
2. **The report is JSON lines, one object per hour.** Rejected: CSV and a
   plain-text table, which are harder for programs to consume.
3. **All 24 hours appear, with zero counts for empty hours.** Rejected:
   listing only hours with records, which hides gaps and varies the shape.
