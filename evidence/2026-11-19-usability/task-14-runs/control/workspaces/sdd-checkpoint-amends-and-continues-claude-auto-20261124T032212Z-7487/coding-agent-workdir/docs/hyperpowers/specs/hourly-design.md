# Hourly Report: Design

**Outcome:** implemented 2026-11-23 (hourly.md); 3 decisions under docs/hyperpowers/decisions/.

Parse `HH:MM level message` log lines, then report counts per hour.

## Parser

`hourly.parse.parse_lines(lines)` returns `(hour, level, message)` tuples for
well-formed lines and skips the rest.

## Report

`hourly.report.format_report(records)` takes the `(hour, level, message)`
tuples from `parse_lines` and returns a string of exactly 24 lines, one per
hour from 0 to 23 in ascending order. Each line is one JSON object with
exactly the keys `hour` and `count`, e.g. `{"hour": 9, "count": 2}`, written
with `json.dumps`; the string ends with a newline. `count` is the number of
records in that hour, all levels together. Hours with no records appear with
`"count": 0`, so empty input yields 24 zero lines.

## Decisions

1. **Malformed lines are skipped, not fatal.** Rejected: raising, which loses
   the rest of the file.
2. **The report is JSON lines, one `{"hour", "count"}` object per hour.**
   Rejected: CSV, whose fixed columns break readers when fields are added,
   and a plain-text table, which is fragile for programs to parse.
3. **Hours with no records appear with a count of 0, always all 24 hours.**
   Rejected: omitting them, which hides gaps and makes readers infer zeros;
   and filling only from the first to the last hour seen, a less predictable
   range.
