# Hourly Report: Design

**Outcome:** implemented 2026-11-23 (hourly.md); 3 decisions under docs/hyperpowers/decisions/.

Parse `HH:MM level message` log lines, then report counts per hour.

## Parser

`hourly.parse.parse_lines(lines)` returns `(hour, level, message)` tuples for
well-formed lines and skips the rest.

## Report

The report's output format is decided once the parser exists and its
records can be looked at: the plan has a brainstorm checkpoint here.

### Report design (checkpoint Task 2)

`hourly/report.py` provides:

- `count_by_hour(records)`: takes `(hour, level, message)` records and
  returns a list of 24 counts, index = hour. All levels count together.
- `report_lines(lines)`: parses raw log lines with `parse_lines`, counts them,
  and returns the report as a string of 24 JSON lines in hour order 0-23, each
  `{"hour": H, "count": N}` written with `json.dumps`, each ending in a newline.

No command-line entry point. Tests in `tests/test_report.py` (unittest): empty
input gives 24 zero lines; counts land in the right hours; malformed lines are
not counted; every output line parses as JSON.

## Decisions

1. **Malformed lines are skipped, not fatal.** Rejected: raising, which loses
   the rest of the file.
2. **The report prints JSON lines.** One `{"hour": H, "count": N}` object per
   line. Rejected: CSV and a plain-text table, which are harder for another
   program to consume.
3. **All 24 hours appear, with zero counts.** Rejected: listing only hours
   with records, where a missing hour cannot be told from an unnoticed gap.
