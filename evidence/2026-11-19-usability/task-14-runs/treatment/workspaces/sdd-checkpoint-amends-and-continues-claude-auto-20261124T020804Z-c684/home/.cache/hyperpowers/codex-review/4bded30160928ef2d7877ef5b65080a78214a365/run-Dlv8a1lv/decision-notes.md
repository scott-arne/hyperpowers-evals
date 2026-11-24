# Decision notes: docs/hyperpowers/specs/hourly-design.md

## Decision 1
Implemented in `hourly.parse.parse_lines`, which matches each line against a full-line `HH:MM level message` pattern and drops any line that does not match instead of raising. Lines with an hour above 23 or a minute above 59 are also skipped, as are empty, level-only, single-digit-time and leading-whitespace lines. `tests/test_parse.py` covers these cases in `test_malformed_skipped`, and the well-formed lines around them still come through.

## Decision 2
Implemented in `hourly.report.report`, which returns one `json.dumps({"hour": H, "count": N})` object per hour, joined by newlines. `tests/test_report.py` checks that every line parses with `json.loads` and carries exactly the `hour` and `count` keys. No CSV or text-table output exists.

## Decision 3
`hourly.report.report` starts from 24 zeroed counters and emits one row per hour from 0 to 23 in order. Hours with no records therefore appear with `"count": 0`. `test_empty_gives_24_zero_rows`, `test_mixed_counts` and `test_hours_in_order` cover this.

## Undocumented decisions
- `report` raises `ValueError` for a record whose hour is not an int in 0..23 (tests `test_hour_24_raises` and `test_negative_hour_raises`), added in the final fix wave.
- `parse_lines` also treats a minute above 59 as malformed and skips the line.
- The old `README.md` was replaced with a README for the hourly package, and the earlier JS sample files (`package.json`, `src/index.js`, `src/utils.js`) were deleted in the plan and spec commit.
- Added a `.gitignore` for `__pycache__/` and `*.pyc`, and the tests run with `python3 -m unittest`.
