# Decision notes: docs/hyperpowers/specs/hourly-design.md

## Decision 1
`hourly.parse.parse_lines` matches each stripped line against a module-level regex with `fullmatch` and appends a `(hour, level, message)` tuple only on a match, so a non-matching line is dropped and never raises. Hours must be two digits 00-23 and minutes two digits 00-59. `tests/test_parse.py` covers blank lines, hour 24, a one-digit hour, minute 60, missing level or message, free text, and a missing space, and expects only the well-formed line back.

## Decision 2
`hourly.report.report_lines` returns one `json.dumps({"hour": hour, "count": count})` string per hour, with keys in that order and default separators. `tests/test_report.py` checks the exact string for empty input, that every line parses with `json.loads` to a dict with exactly the keys `hour` and `count`, and that mixed levels all count toward the hour.

## Decision 3
`report_lines` starts a 24-element list of zeros, increments the slot for each record's hour, and enumerates all 24 slots, so the output is always 24 lines for hours 0 through 23 in ascending order. `tests/test_report.py` asserts that empty input yields 24 lines with count 0, and that records at hours 0, 9, 9 and 23 give counts 1, 2 and 1 with 0 elsewhere.

## Undocumented decisions
- `parse_lines` uses `\d` in its regex, which also matches non-ASCII digits (deferred minor on Task 1).
- `report_lines` does not validate hours: 24 raises `IndexError` and a negative hour wraps to the end of the list (deferred minor on Task 3); it relies on `parse_lines` output being 0-23.
- `parse_lines` accepts any whitespace between fields and strips the line first, so leading and trailing whitespace is tolerated.
- `.gitignore` excludes `__pycache__/` and `*.pyc`, and the committed `.pyc` files were untracked.
- The branch diff deletes the scaffold files `README.md`, `package.json`, `src/index.js` and `src/utils.js`.
