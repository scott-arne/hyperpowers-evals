# Hourly Report: Design

**Outcome:** implemented 2026-11-23 (hourly.md); 3 decisions under docs/hyperpowers/decisions/.

Parse `HH:MM level message` log lines, then report counts per hour.

## Parser

`hourly.parse.parse_lines(lines)` returns `(hour, level, message)` tuples for
well-formed lines and skips the rest.

## Report

`hourly.report.report_lines(records)` takes the `(hour, level, message)`
tuples from `parse_lines` and returns the report as JSON lines: exactly 24
lines, one per hour from 0 to 23 in ascending order, each a JSON object
`{"hour": <int>, "count": <int>}` followed by a newline. A record counts
toward its hour whatever its level. Hours with no records appear with
`"count": 0`.

## Decisions

1. **Malformed lines are skipped, not fatal.** Rejected: raising, which loses
   the rest of the file.
2. **The report is JSON lines, one object per hour with `hour` and `count`.**
   Rejected: CSV, which is flat and breaks positional readers when a field
   is added; a plain-text table, which is not parseable. Counts are per
   hour, not split by level.
3. **Hours with no records appear with a count of zero.** The report is
   always 24 lines, hours 0 to 23. Rejected: omitting empty hours, which
   leaves every reader to fill the gaps and hides "no records" from "not
   reported".
