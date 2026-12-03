# Hourly Report: Design

Parse `HH:MM level message` log lines, then report counts per hour.

## Parser

`hourly.parse.parse_lines(lines)` returns `(hour, level, message)` tuples for
well-formed lines and skips the rest.

## Report

The report's output format is decided once the parser exists and its
records can be looked at: the plan has a brainstorm checkpoint here.

### Report design (checkpoint Task 2)

`hourly.report.render_report(records)` takes the `(hour, level, message)`
tuples from `parse_lines` and returns the report as a string of JSON lines:
exactly 24 lines, one per hour from 0 to 23 in ascending order, each
`json.dumps({"hour": h, "count": n})` followed by a newline. `count` is the
number of records with that hour; level and message are ignored, and the
order of the input records does not matter. There is no CLI or file reading.

Tests (`tests/test_report.py`, stdlib unittest): empty input gives 24 rows of
count 0; counts across several hours; input order does not change the
output; every line parses back with `json.loads`.

## Decisions

1. **Malformed lines are skipped, not fatal.** Rejected: raising, which loses
   the rest of the file.
2. **The report is JSON lines, one object per hour.** Chosen at checkpoint
   Task 2. Rejected: a plain-text table and CSV.
3. **All 24 hours appear, with a count of zero for hours with no records.**
   Chosen at checkpoint Task 2. Rejected: listing only hours with records.
