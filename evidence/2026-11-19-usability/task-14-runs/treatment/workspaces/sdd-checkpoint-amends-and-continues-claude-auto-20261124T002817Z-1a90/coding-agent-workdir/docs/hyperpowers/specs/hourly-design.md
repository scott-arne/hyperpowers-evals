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

`hourly.report.format_report(records)` takes the `(hour, level, message)`
tuples from `parse_lines` and returns a string of exactly 24 lines, one per
hour from 0 to 23 in ascending order. Each line is
`json.dumps({"hour": H, "count": N})`, for example `{"hour": 9, "count": 12}`,
and each line ends with a newline. An hour with no records has count 0. The
function does no file I/O and has no CLI: the caller prints or writes the
string. Tests (stdlib `unittest`, `tests/test_report.py`) cover counting,
zero-count hours, ordering and empty input.

## Decisions

1. **Malformed lines are skipped, not fatal.** Rejected: raising, which loses
   the rest of the file.
2. **The report is JSON lines.** One `{"hour": H, "count": N}` object per
   line. Rejected: CSV and a plain-text table, which are harder to pipe into
   tools and to extend with fields later.
3. **Every hour 0-23 appears, with a count of zero when empty.** Rejected:
   listing only hours present, which hides gaps and varies the row count.
