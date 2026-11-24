# Decision notes: docs/hyperpowers/specs/hourly-design.md

## Decision 1
hourly.parse.parse_lines skips any line that does not fully match the HH:MM level message pattern and never raises. The pattern restricts hours to 00-23 and minutes to 00-59 and requires ASCII digits, a single space separator, and a non-empty message. parse_lines is implemented as a generator rather than returning a list. tests/test_parse.py covers a range of malformed lines being skipped, including out-of-range times, missing fields, and non-ASCII digits.

## Decision 2
hourly.report.format_report returns one string of JSON lines, built with json.dumps and its default separators. Each line is `{"hour": h, "count": n}` with the keys in that order, and each ends in a newline. tests/test_report.py checks exact line text, ordering, and counting across levels. test_parse_into_format_report feeds parse_lines output into format_report.

## Decision 3
format_report always emits exactly 24 lines, hours 0 to 23 in order, using a fixed 24-slot counter, so hours with no records get `"count": 0`. Empty input yields 24 zero lines. tests/test_report.py covers zero-count hours and empty input.
