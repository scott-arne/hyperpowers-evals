# Hourly Report: Design

**Outcome:** implemented 2026-11-23 (hourly.md); 2 decisions under docs/hyperpowers/decisions/.

Parse `HH:MM level message` log lines, then report counts per hour.

## Parser

`hourly.parse.parse_lines(lines)` returns `(hour, level, message)` tuples for
well-formed lines and skips the rest.

## Report

`hourly.report.report_lines(records)` takes the `(hour, level, message)`
tuples from `parse_lines` and returns 24 JSON lines, one per hour 0 through 23
in ascending order: `{"hour": 9, "count": 2}`. The count includes every record
in that hour, whatever its level. An hour with no records appears with
`"count": 0`. There is no command-line entry point.

## Decisions

1. **Malformed lines are skipped, not fatal.** Rejected: raising, which loses
   the rest of the file.
2. **The report is JSON lines with all 24 hours.** One object per hour with
   `hour` and `count`, zero-count hours included. Rejected: CSV and a
   plain-text table (the human partner chose JSON lines for tool
   consumption), and omitting empty hours, which hides silent hours.
