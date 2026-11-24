# Decision notes: docs/hyperpowers/specs/hourly-design.md

## Decision 1
`hourly.parse.parse_lines` matches each stripped line against a single compiled pattern with `fullmatch` and appends a record only on a match, so any non-matching line is dropped and never raises. The pattern requires a two-digit hour from 00 to 23 and minutes from 00 to 59. `tests/test_parse.py` covers the skip behaviour in `test_skips_malformed` (bad hour, bad minute, missing message, garbage, blank, one-digit hour, no separator) and `test_mixed_skips_only_bad`, which shows good lines surviving around bad ones.

## Decision 2
`hourly.report.build_report` returns a string with one `json.dumps({"hour": h, "count": n})` object per line, each ending in a newline. `tests/test_report.py` checks that every line parses as JSON with exactly the keys `hour` and `count`, and that the output ends with a newline. It also asserts the exact serialised form `{"hour": 1, "count": 1}`.

## Decision 3
`build_report` starts from a 24-slot list of zeros, increments the slot for each record's hour, and emits all 24 slots in ascending order. Hours with no records therefore appear with `"count": 0`. `test_zero_filled`, `test_empty_input` (exactly 24 zero lines) and `test_ascending_order` cover this. `test_zero_filled` does not assert that hour 5 has count 1.

## Undocumented decisions
- `parse_lines` compiles its pattern with `re.DOTALL`, which no decision item or test covers.
- `parse_lines` strips each line before matching, so surrounding whitespace is tolerated and message text is kept as written.
- `build_report` indexes counts directly by record hour, so a record with an hour outside 0 to 23 would raise instead of being skipped. This relies on `parse_lines` having validated the hour.
