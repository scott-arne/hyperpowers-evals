# Hourly Report: Design

**Outcome:** implemented 2026-11-23 (hourly.md); 3 decisions under docs/hyperpowers/decisions/.

Parse `HH:MM level message` log lines, then report counts per hour.

## Parser

`hourly.parse.parse_lines(lines)` returns `(hour, level, message)` tuples for
well-formed lines and skips the rest.

## Report

`hourly.report.build_report(records)` takes `parse_lines` output and returns
the report as JSON lines: exactly 24 lines, one per hour from 0 to 23 in
order, each a JSON object with the keys `hour` and `count`, for example
`{"hour": 9, "count": 12}`. Hours with no records appear with `"count": 0`.
Every line ends with a newline. Settled at the plan's brainstorm checkpoint.

## Decisions

1. **Malformed lines are skipped, not fatal.** Rejected: raising, which loses
   the rest of the file.
2. **The report is JSON lines, one object per hour.** Each line is
   `{"hour": H, "count": N}`. Rejected: CSV and a plain-text table. The human
   partner chose a format that tools can read line by line.
3. **Hours with no records appear with a count of 0.** The report always has
   24 lines. Rejected: omitting empty hours, which pushes gap-filling onto
   every consumer.
