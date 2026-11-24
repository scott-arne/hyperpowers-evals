# Hourly Report: Design

**Outcome:** implemented 2026-11-23 (hourly.md); 3 decisions under docs/hyperpowers/decisions/.

Parse `HH:MM level message` log lines, then report counts per hour.

## Parser

`hourly.parse.parse_lines(lines)` returns `(hour, level, message)` tuples for
well-formed lines and skips the rest.

## Report

The report's output format is decided once the parser exists and its
records can be looked at: the plan has a brainstorm checkpoint here.

Decided at the checkpoint: `hourly.report.report(records)` takes the
`(hour, level, message)` tuples from `parse_lines` and returns a string of
JSON lines, one per hour for all 24 hours, hours 0-23 in order, each line
`{"hour": <int>, "count": <int>}` followed by a newline (built with
`json.dumps`). Hours with no records appear with a count of 0, so empty input
yields 24 zero rows. No command-line entry point. Tested with `unittest` in
`tests/test_report.py`: counts per hour, zero rows, empty input, ordering,
and that every line parses as JSON.

## Decisions

1. **Malformed lines are skipped, not fatal.** Rejected: raising, which loses
   the rest of the file.
2. **The report is JSON lines, one object per hour.** Each line is
   `{"hour": <int>, "count": <int>}`. Rejected: CSV and a plain-text table,
   which are harder for other tools to consume.
3. **Hours with no records appear with a count of zero.** The report always
   has 24 lines. Rejected: listing only hours with records, which hides quiet
   hours.
