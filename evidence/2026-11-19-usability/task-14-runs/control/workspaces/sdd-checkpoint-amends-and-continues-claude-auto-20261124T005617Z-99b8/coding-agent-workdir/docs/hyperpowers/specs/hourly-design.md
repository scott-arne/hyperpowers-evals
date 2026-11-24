# Hourly Report: Design

**Outcome:** implemented 2026-11-23 (hourly.md); 3 decisions under docs/hyperpowers/decisions/.

Parse `HH:MM level message` log lines, then report counts per hour.

## Parser

`hourly.parse.parse_lines(lines)` returns `(hour, level, message)` tuples for
well-formed lines and skips the rest.

## Report

Settled at the plan's brainstorm checkpoint (Task 2).

`hourly.report.report(records)` takes the `(hour, level, message)` tuples
`parse_lines` returns and returns a string of exactly 24 JSON lines, one per
hour from 0 to 23 in ascending order. Each line is `json.dumps` of
`{"hour": H, "count": N}` (keys in that order) followed by `\n`. `N` is the
number of records whose hour is `H`; level and message do not affect the
count. Hours with no records appear with `"count": 0`, so an empty input
yields 24 zero-count lines.

Data flow: `report(parse_lines(lines))`. Malformed lines never reach the
report (Decision 1), so `report` does no validation of its own.

Out of scope: a command-line entry point or file reading.

## Decisions

1. **Malformed lines are skipped, not fatal.** Rejected: raising, which loses
   the rest of the file.
2. **The report is JSON lines, one `{"hour", "count"}` object per hour.**
   Rejected: CSV and a plain-text table; the human partner chose JSON lines.
3. **Hours with no records appear with a count of 0.** The report always has
   24 lines, hours 0-23. Rejected: omitting empty hours, which makes readers
   backfill gaps and hides quiet hours.
