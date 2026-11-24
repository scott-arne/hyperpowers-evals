# Decision notes: docs/hyperpowers/specs/hourly-design.md

## Decision 1
`hourly.parse.parse_lines` skips malformed lines and never raises on a bad line. It matches each line against a full-line regex (hour 00-23, minute 00-59, a level, a non-empty message), so lines such as `24:00 INFO late`, `12:05 INFO` and ` 12:05 INFO leading space` are dropped. A final-review fix in the same branch restricted the digit classes to ASCII, so non-ASCII digits are also skipped. `tests/test_parse.py` covers malformed lines, non-ASCII digits, and good lines that follow bad ones still being returned.

## Decision 2
The new `hourly.report.format_report` takes the `(hour, level, message)` tuples from `parse_lines` and returns JSON lines. Each line is `json.dumps({"hour": h, "count": n})` followed by a newline, with the keys in that order. `tests/test_report.py` checks the exact output for empty input, that every line parses as JSON with keys `hour` and `count` in that order, and that the hours ascend.

## Decision 3
`format_report` always returns exactly 24 lines for hours 0-23 ascending. It starts from 24 zero counts, so an hour with no records appears with `"count": 0`, and every record counts toward its hour whatever its level. `tests/test_report.py` covers the all-zero report for empty input, per-hour counts across levels, and a parse-then-format case where malformed lines are skipped and empty hours stay at 0.

## Undocumented decisions
- `format_report` does not validate the hour, so a record with an hour outside 0-23 (negative hours included) is miscounted instead of rejected. It relies on `parse_lines` returning only hours 0-23.
- `.gitignore` was added to ignore `__pycache__/` and `*.pyc`, after the first task committed compiled files.
