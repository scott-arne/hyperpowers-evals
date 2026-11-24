# Hourly Report: Design

**Outcome:** implemented 2026-11-23 (hourly.md); 3 decisions under docs/hyperpowers/decisions/.

Parse `HH:MM level message` log lines, then report counts per hour.

## Parser

`hourly.parse.parse_lines(lines)` returns `(hour, level, message)` tuples for
well-formed lines and skips the rest.

## Report

`hourly.report.format_report(records)` takes the `(hour, level, message)`
tuples `parse_lines` returns and returns JSON lines: exactly 24 lines, hours
0-23 ascending, each `{"hour": H, "count": N}` followed by a newline. `N`
counts every record with that hour, whatever its level; an hour with no
records appears with `"count": 0`. (Decided at the plan's checkpoint, once
the parser existed.)

## Decisions

1. **Malformed lines are skipped, not fatal.** Rejected: raising, which loses
   the rest of the file.
2. **The report is JSON lines, one object per hour with `hour` and `count`.**
   Rejected: CSV, whose fixed columns break positional readers if fields are
   added; a plain-text table, which tools would have to scrape.
3. **Hours with no records appear with a count of 0.** The report is always
   24 lines, so readers can index by hour. Rejected: omitting empty hours,
   which makes every reader fill the gaps itself.
