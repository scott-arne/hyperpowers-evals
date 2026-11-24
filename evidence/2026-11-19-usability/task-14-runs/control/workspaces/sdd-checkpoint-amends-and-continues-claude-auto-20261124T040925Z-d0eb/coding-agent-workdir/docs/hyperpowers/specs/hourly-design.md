# Hourly Report: Design

**Outcome:** implemented 2026-11-23 (hourly.md); 3 decisions under docs/hyperpowers/decisions/.

Parse `HH:MM level message` log lines, then report counts per hour.

## Parser

`hourly.parse.parse_lines(lines)` returns `(hour, level, message)` tuples for
well-formed lines and skips the rest.

## Report

`hourly.report.count_by_hour(records)` takes `parse_lines` output and returns
a list of 24 counts indexed by hour (0-23), all levels counted together.

`hourly.report.format_report(records)` returns the report as JSON lines: 24
lines, hours 0 through 23 in order, each `json.dumps({"hour": H, "count": N})`
followed by a newline. Hours with no records appear with `"count": 0`, so empty
input yields 24 zero lines.

Out of scope: a command-line entry point and per-level counts.

## Decisions

1. **Malformed lines are skipped, not fatal.** Rejected: raising, which loses
   the rest of the file.
2. **The report is JSON lines, one object per hour.** Each line is
   `{"hour": H, "count": N}`. Rejected: CSV, whose positional columns break
   readers when a field is added; a plain-text table, which programs can only
   parse by relying on its layout.
3. **Hours with no records appear with a count of zero.** The report always
   has 24 lines, so silence in an hour is visible without the reader knowing
   the hour range. Rejected: listing only observed hours, where an absent hour
   is ambiguous and consumers must fill gaps themselves.
