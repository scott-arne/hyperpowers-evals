# Decision notes: docs/hyperpowers/specs/hourly-design.md

## Decision 1
`hourly.parse.parse_lines` matches each line against a single anchored pattern (`HH:MM level message`, hour restricted to 00-23, minute to 00-59, single-space field separation, non-empty message) and appends a record only on a match. Lines that do not match are dropped without raising. Tests in `tests/test_parse.py` cover bad hour, bad minute, missing message, blank and garbage lines, and a mixed input that keeps only the good lines. A CRLF ending is handled by stripping `\r\n` before matching, and the message keeps its internal spaces.

## Decision 2
`hourly/report.py` adds `report_lines(lines)`, which returns one string with a `json.dumps({"hour": H, "count": N})` object per line, each ending in a newline. There is no command-line entry point. `tests/test_report.py` parses every output line with `json.loads` and checks that the keys are exactly `hour` and `count`.

## Decision 3
`count_by_hour(records)` starts from a list of 24 zeros indexed by hour and counts all levels together. `report_lines` emits one line for each index 0 to 23 in order, so hours without records appear with a count of 0. `tests/test_report.py` checks that empty input gives 24 lines with hours 0 to 23 and all counts 0. It also checks that counts land in hours 9 and 23 and that malformed lines are not counted.
