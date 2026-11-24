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

- `hourly_counts(records)` takes the `(hour, level, message)` tuples from
  `parse_lines` and returns a list of 24 `(hour, count)` pairs, one per hour
  0-23 in hour order. Hours with no records have a count of 0.
- `format_jsonl(counts)` returns the report as JSON lines: one
  `{"hour": H, "count": N}` object per pair, `hour` and `count` as integers,
  each line newline-terminated, in hour order.

Tests in `tests/test_report.py` cover counts across several hours, empty
input giving 24 zero rows, and the exact JSON text of the output lines.

## Decisions

1. **Malformed lines are skipped, not fatal.** Rejected: raising, which loses
   the rest of the file.
2. **The report is JSON lines.** One `{"hour": H, "count": N}` object per
   line. Rejected: CSV and a plain-text table, which are harder for programs
   to consume.
3. **Hours with no records appear with a count of zero.** The report always
   has 24 lines, 0-23. Rejected: omitting empty hours, which hides quiet
   periods.
