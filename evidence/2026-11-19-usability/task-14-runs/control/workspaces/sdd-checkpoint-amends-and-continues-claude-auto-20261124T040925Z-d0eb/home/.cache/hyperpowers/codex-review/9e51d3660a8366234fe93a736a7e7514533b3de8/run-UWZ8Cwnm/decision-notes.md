# Decision notes: docs/hyperpowers/specs/hourly-design.md

## Decision 1
The hourly.parse module's parse_lines matches each line in full against a pattern for `HH:MM level message`, with hour 00-23 and minute 00-59, and appends a record only on a match. A non-matching line is dropped and never raises, so later lines are still parsed. The tests in tests/test_parse.py cover a list of malformed shapes (empty, out-of-range hour or minute, missing fields, extra or leading spaces) and check that bad lines do not stop good ones. The end-to-end test in tests/test_report.py also feeds a malformed line through parse_lines into format_report.

## Decision 2
The hourly.report module's format_report returns one string of JSON lines, built with `json.dumps({"hour": H, "count": N})` plus a newline for each hour. Key order is `hour` then `count`, and the string ends with a trailing newline. The tests in tests/test_report.py check the key order, the line count, the trailing newline, and that each line parses with json.loads.

## Decision 3
The hourly.report module's count_by_hour starts from a list of 24 zeros indexed by hour, so every hour is present whether or not it has records. format_report iterates all 24 entries in order from 0 to 23, so hours with no records print `"count": 0` and empty input yields 24 zero lines. The tests cover zero-filled hours, empty input for both functions, and the hour sequence 0 through 23.
