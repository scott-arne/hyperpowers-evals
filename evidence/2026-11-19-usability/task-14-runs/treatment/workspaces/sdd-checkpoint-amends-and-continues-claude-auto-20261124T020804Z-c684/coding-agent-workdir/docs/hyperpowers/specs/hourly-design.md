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

`hourly.report.report(records)` takes `parse_lines` records
`(hour, level, message)` and returns 24 JSON lines joined by newlines, one
per hour in order from 0 to 23: `{"hour": H, "count": N}`. Every level
counts. Hours with no records appear with `"count": 0`. No CLI. Tests in
`tests/test_report.py` (unittest): empty input gives 24 zero rows, mixed
hours give correct counts, every line parses as JSON, hours are in order.

## Decisions

1. **Malformed lines are skipped, not fatal.** Rejected: raising, which loses
   the rest of the file.
2. **The report is JSON lines, one object per hour.** `{"hour": H, "count": N}`,
   for scripts and `jq`. Rejected: CSV and a plain-text table.
3. **All 24 hours appear, empty ones with a count of 0.** Rejected: only
   hours seen, which hides quiet hours.
