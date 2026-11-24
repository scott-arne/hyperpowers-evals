# Decision notes: docs/hyperpowers/specs/hourly-design.md

## Decision 1
`hourly.parse.parse_lines` matches each line against a single anchored regex (`fullmatch` after stripping the trailing line ending) and appends a record only on a match. Lines that do not match are dropped without raising, so the rest of the input is still parsed. The hour must be 00-23 and the minute 00-59. `tests/test_parse.py` covers the skipped cases (empty, garbage, out-of-range hour or minute, one-digit hour, missing level or message) and, after the fix wave, `test_whitespace_variants` pins tab separators, CRLF endings and repeated spaces.

## Decision 2
`hourly.report.to_json_lines` renders one `json.dumps({"hour": h, "count": c})` object per hour, in hour order, each followed by a newline. `tests/test_report.py` checks the exact line text, hour order and newline termination, and parses every output line back with `json.loads`. No CSV or text-table renderer exists.

## Decision 3
`hourly.report.count_by_hour` starts from a list of 24 zeros, so every hour is present whether or not it has records. `to_json_lines` emits one line per list entry, so the output is always 24 lines. Tests cover empty input giving 24 zeros, counts spread across hours 0, 9 and 23, and an end-to-end case through `parse_lines` that asserts 24 rows.

## Undocumented decisions
- `count_by_hour` raises `ValueError` for any record whose hour is outside 0-23. This was added in the final fix wave, with `test_out_of_range_hour_raises` covering -1 and 24.
- `parse_lines` raises `AttributeError` on non-string items. This was reviewed and dismissed, and it has no test.
