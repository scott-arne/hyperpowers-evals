# Decision notes: docs/hyperpowers/specs/hourly-design.md

## Decision 1
`hourly.parse.parse_lines` matches each line against a full-line regex for `HH:MM level message` (hour 00-23, minute 00-59, non-empty level and message) and appends a record only on a match. Non-matching lines are dropped without raising, so the rest of the input is still parsed. `tests/test_parse.py` covers this: `test_malformed_lines_skipped` and `test_mixed_keeps_good_and_never_raises`. Deferred minor: the regex's `\d` and `\s` also match Unicode digits and whitespace.

## Decision 2
`hourly.report.format_report` returns one `json.dumps({"hour": h, "count": n})` line per hour, each ended with a newline. It does not emit CSV or a text table. `tests/test_report.py` checks that every line parses as JSON with exactly the keys `hour` and `count`, that the hours run in order, and that the example line `{"hour": 9, "count": 2}` appears. It also checks that the output ends with a single newline and no blank line.

## Decision 3
`format_report` starts from a 24-element list of zero counts and increments the slot for each record's hour, whatever its level. It always emits all 24 hours, 0 to 23 in ascending order, so hours with no records get `"count": 0`. The tests cover empty input giving 24 zero lines, hours 0 and 23 being counted, and mixed hours. Out-of-range hours are not validated: they raise IndexError, and a negative hour wraps. `parse_lines` guarantees the range, so this is a deferred minor.
