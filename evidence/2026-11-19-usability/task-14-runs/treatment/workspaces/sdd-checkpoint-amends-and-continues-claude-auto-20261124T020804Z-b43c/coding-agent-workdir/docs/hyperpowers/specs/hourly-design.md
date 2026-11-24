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

`hourly/report.py` holds two functions, standard library only:

- `hourly_counts(records)` takes the parser's `(hour, level, message)` records
  and returns `[(hour, count)]` for every hour 0 through 23, in order, with
  `count` 0 for hours that have no records.
- `format_jsonl(counts)` returns the report as JSON lines: one line per hour,
  `{"hour": 9, "count": 2}`, written with `json.dumps` with keys in the order
  `hour`, `count`, each line ending in a newline.

Tests live in `tests/test_report.py` (unittest): empty input gives 24 zero
lines, counts land in the right hours, the exact line format, and an
end-to-end run from raw lines through `parse_lines`. No command-line entry
point.

## Decisions

1. **Malformed lines are skipped, not fatal.** Rejected: raising, which loses
   the rest of the file.
2. **The report is JSON lines, one object per hour.** Rejected: CSV and a
   plain-text table, which scripts and `jq` consume less directly.
3. **Every hour 0-23 appears, with count 0 when empty.** Rejected: skipping
   empty hours, and filling only the gaps between the first and last hour.
