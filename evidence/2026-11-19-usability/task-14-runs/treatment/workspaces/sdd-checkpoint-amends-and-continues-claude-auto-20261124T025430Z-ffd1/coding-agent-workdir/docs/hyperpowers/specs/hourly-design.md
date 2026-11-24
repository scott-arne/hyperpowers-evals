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

- `hourly_counts(records)` returns a list of 24 ints, index = hour, counting
  every `(hour, level, message)` record regardless of level.
- `format_report(records)` returns the report as JSON lines: exactly 24 lines,
  hours 0 through 23 in order, each `json.dumps({"hour": h, "count": n})`,
  joined with `"\n"` (no trailing newline). Hours with no records appear with
  `"count": 0`.

No CLI entry point in this stage. Tests in `tests/test_report.py` (unittest):
empty input yields 24 zero rows; counts land in the right hours; every line
parses as JSON.

## Decisions

1. **Malformed lines are skipped, not fatal.** Rejected: raising, which loses
   the rest of the file.
2. **The report is JSON lines.** One JSON object per hour, for feeding other
   tools. Rejected: a plain-text table (hard to parse) and CSV.
3. **All 24 hours appear, empty ones with a count of zero.** Fixed shape and
   visible gaps. Rejected: listing only hours with records, which hides
   quiet hours.
