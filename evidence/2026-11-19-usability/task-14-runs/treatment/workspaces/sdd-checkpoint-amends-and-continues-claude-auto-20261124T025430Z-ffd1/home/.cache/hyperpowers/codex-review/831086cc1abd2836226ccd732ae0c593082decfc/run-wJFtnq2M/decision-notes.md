# Decision notes: docs/hyperpowers/specs/hourly-design.md

## Decision 1
`hourly.parse.parse_lines` matches each line against a single anchored regex and appends a record only on a match, so it never raises on bad input. Lines with a bad or out-of-range time, a missing message, a blank line, or a message containing an embedded newline are skipped. The final fix wave dropped `re.DOTALL` so multi-line messages are skipped. `tests/test_parse.py` covers each of these cases and a mixed input where good lines survive around bad ones.

## Decision 2
`hourly.report.format_report` emits one `json.dumps({"hour": h, "count": n})` object per line, joined with a newline and with no trailing newline. `tests/test_report.py` checks that every line parses with `json.loads` to exactly the keys `hour` and `count`, and checks the exact text of the first line. No CLI entry point was added.

## Decision 3
`hourly.report.hourly_counts` starts from a list of 24 zeros indexed by hour, and `format_report` emits a row for every index from 0 to 23 in order. Hours with no records appear with `"count": 0`. `tests/test_report.py` asserts that empty input yields 24 zero rows. It also asserts that records in hours 0, 23 and 7 land in the right rows and that an untouched hour is 0.

## Undocumented decisions
- `hourly_counts` does not validate the hour range: 24 raises IndexError and -1 counts into hour 23. The ledger dismissed this because records only come from `parse_lines`, which yields 0 to 23.
- A `.gitignore` excluding `__pycache__/` and `*.pyc` was added, and the committed pyc files were removed.
