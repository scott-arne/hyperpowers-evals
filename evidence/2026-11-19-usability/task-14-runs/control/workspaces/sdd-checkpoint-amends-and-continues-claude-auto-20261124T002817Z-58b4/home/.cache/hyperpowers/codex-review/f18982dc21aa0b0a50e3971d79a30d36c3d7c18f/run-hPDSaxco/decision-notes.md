# Decision notes: docs/hyperpowers/specs/hourly-design.md

## Decision 1
`hourly.parse.parse_lines` skips lines that do not fully match the `HH:MM level message` pattern instead of raising, so the rest of the input is still parsed. `tests/test_parse.py` covers this in `test_malformed_skipped` (bad hour, bad minute, missing message, extra spaces, empty lines), and `test_parse_and_report_end_to_end` in `tests/test_report.py` checks that a malformed line is dropped before reporting.

## Decision 2
`hourly.report.report_lines` returns one `json.dumps({"hour": h, "count": n})` string per hour, with exactly the keys `hour` and `count`. `tests/test_report.py` checks that each line parses with `json.loads` to a dict with only those keys (`test_each_line_has_exactly_hour_and_count`) and checks the exact line text (`test_exact_line_format`). No CLI or file I/O was added.

## Decision 3
`report_lines` starts from 24 zeroed counters, so it always returns 24 lines in ascending hour order, and hours with no records appear with count 0. `test_empty_gives_24_zero_lines`, `test_counts_across_hours_and_levels` and `test_hour_order` cover this. An hour outside 0 to 23 is not validated in `report_lines` (it would raise or wrap); this was deferred as minor, since `parse_lines` only produces hours 0 to 23.

## Undocumented decisions
- `parse_lines` returns a list, accepts any iterable, and strips trailing line endings before matching.
- `report_lines` does not validate the hour range of its input records; it relies on `parse_lines` to guarantee 0 to 23.
- A `.gitignore` for `__pycache__/` and `*.pyc` was added and committed `.pyc` files were untracked.
