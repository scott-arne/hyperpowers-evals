# Decision notes: docs/hyperpowers/specs/hourly-design.md

## Decision 1
`hourly.parse.parse_lines` is a generator that matches each line against a full-match regex for `HH:MM level message` (hour 00-23, minute 00-59, non-blank message) and yields `(hour, level, message)` with the hour as an int. A line that does not match is skipped, so later good lines are still yielded. `tests/test_parse.py` covers this: `test_malformed_lines_skipped` checks that a range of bad lines yields nothing, and `test_bad_lines_do_not_stop_good_ones` checks that good lines around bad ones still come through. Deferred minors: the regex `\d` was left to match non-ASCII digits, and there is no CRLF or explicit `:59` minute test.

## Decision 2
`hourly.report.report_lines` takes an iterable of `(hour, level, message)` records and returns a list of 24 `json.dumps({"hour": h, "count": n})` strings, hours 0 through 23 in ascending order. It counts every record in an hour whatever its level, and an hour with no records gets `"count": 0`. `tests/test_report.py` covers per-hour counts across levels, all 24 hours in order with zeros, empty input, generator input, and exactly the keys `hour` and `count`. Task 3 in the plan implemented this decision. `report_lines` does not guard against out-of-range hours; this is a deferred minor, and `parse_lines` cannot produce such hours.

## Undocumented decisions
- The final fix wave removed the committed `__pycache__` bytecode files and added a `.gitignore` for `__pycache__/` and `*.pyc`.
- The starter files `README.md`, `package.json`, `src/index.js` and `src/utils.js` were deleted in the branch diff.
- `parse_lines` treats a line whose message is whitespace-only as malformed and skips it.
- `parse_lines` strips a trailing `\r` or `\n` before matching.
