# Hourly Report: Design

**Outcome:** implemented 2026-11-23 (hourly.md); 3 decisions under docs/hyperpowers/decisions/.

Parse `HH:MM level message` log lines, then report counts per hour.

## Parser

`hourly.parse.parse_lines(lines)` returns `(hour, level, message)` tuples for
well-formed lines and skips the rest.

## Report

`hourly.report.format_report(records)` takes the `(hour, level, message)`
tuples from `parse_lines` and returns JSON lines: exactly 24 lines, hours 0
through 23 in ascending order, each `{"hour": H, "count": N}` followed by a
newline. N counts every record in that hour, whatever its level; an hour with
no records has count 0. There is no command-line entry point.

(Decided at the plan's brainstorm checkpoint, 2026-11-23.)

## Decisions

1. **Malformed lines are skipped, not fatal.** Rejected: raising, which loses
   the rest of the file.
2. **The report is JSON lines, one object per hour with `hour` and `count`.**
   Rejected: CSV, which is awkward to extend with nested fields later, and a
   plain-text table, which is fragile as input to other tools.
3. **All 24 hours appear, with a count of 0 when an hour has no records.**
   Rejected: listing only hours seen, which makes every consumer fill gaps.
