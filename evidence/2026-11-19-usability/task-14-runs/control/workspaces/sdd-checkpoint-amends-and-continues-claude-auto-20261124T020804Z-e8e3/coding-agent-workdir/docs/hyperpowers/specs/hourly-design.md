# Hourly Report: Design

**Outcome:** implemented 2026-11-23 (hourly.md); 3 decisions under docs/hyperpowers/decisions/.

Parse `HH:MM level message` log lines, then report counts per hour.

## Parser

`hourly.parse.parse_lines(lines)` returns `(hour, level, message)` tuples for
well-formed lines and skips the rest.

## Report

`hourly.report.report_lines(records)` takes the `(hour, level, message)`
tuples from `parse_lines` and returns 24 strings, one JSON object per hour,
hours 0 through 23 in ascending order: `{"hour": 9, "count": 2}`. Every
record counts regardless of level. An hour with no records appears with
`"count": 0`. (Settled at the plan's brainstorm checkpoint, 2026-11-23.)

## Decisions

1. **Malformed lines are skipped, not fatal.** Rejected: raising, which loses
   the rest of the file.
2. **The report is JSON lines, one object per hour with `hour` and `count`.**
   Rejected: CSV and a plain-text table, both offered at the checkpoint;
   each JSON line stands alone and loads without a header or column parsing.
3. **Hours with no records appear with a count of 0.** Rejected: listing
   only hours seen, which leaves consumers to infer gaps; all 24 hours keep
   the output a fixed shape.
