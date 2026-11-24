# Hourly Report: Design

**Outcome:** implemented 2026-11-23 (hourly.md); 3 decisions under docs/hyperpowers/decisions/.

Parse `HH:MM level message` log lines, then report counts per hour.

## Parser

`hourly.parse.parse_lines(lines)` returns `(hour, level, message)` tuples for
well-formed lines and skips the rest.

## Report

`hourly.report.format_report(records)` takes `parse_lines` output and returns
JSON lines text: exactly 24 lines, hours 0 through 23 in ascending order, each
`{"hour": H, "count": N}` followed by a newline. `count` is the number of
records in that hour across all levels; an hour with no records has count 0.
(Decided at the plan's Task 2 checkpoint.)

## Decisions

1. **Malformed lines are skipped, not fatal.** Rejected: raising, which loses
   the rest of the file.
2. **The report is JSON lines, one object per hour with `hour` and `count`.**
   Rejected: CSV and a plain-text table; the human partner chose JSON lines at
   the checkpoint for script and `jq` consumption.
3. **Every hour 0-23 appears; hours with no records have count 0.** Rejected:
   omitting quiet hours, which makes the output's shape depend on the data and
   hides gaps.
