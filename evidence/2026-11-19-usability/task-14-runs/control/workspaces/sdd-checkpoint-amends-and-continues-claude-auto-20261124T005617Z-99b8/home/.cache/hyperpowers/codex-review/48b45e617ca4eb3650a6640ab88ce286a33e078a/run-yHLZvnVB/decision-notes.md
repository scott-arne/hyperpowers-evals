# Decision notes: docs/hyperpowers/specs/hourly-design.md

## Decision 1
`hourly.parse.parse_lines` collects `(hour, level, message)` tuples for lines matching a fullmatch regex and silently drops every other line, so one bad line never stops the rest of the file. Nothing in the parser raises. `tests/test_parse.py` covers this: a malformed-lines test expects an empty result, and a mixed-input test expects the good lines kept in order.

## Decision 2
`hourly.report.report` returns the report as one string. Each line is `json.dumps({"hour": h, "count": n})` followed by `"\n"`, with keys in hour-then-count order. `tests/test_report.py` checks that each line parses with `json.loads` to keys `hour` then `count`, that the exact line text is `{"hour": 0, "count": 1}`, and that the output ends with a newline. This decision was added to the spec at the Task 2 checkpoint, and Task 3 was added to the plan to implement it.

## Decision 3
`report` starts from 24 zero counters, increments the counter for each record's hour, and emits all 24 hours in ascending order. Hours with no records therefore appear with `"count": 0`, and an empty input yields 24 zero-count lines. `tests/test_report.py` covers the empty input, several records in one hour, and records across hours. This decision was added at the Task 2 checkpoint together with Decision 2.

## Undocumented decisions
- The parser's line grammar is `HH:MM level message` with exactly single spaces and a zero-padded two-digit hour 00-23 and minute 00-59. Lines with a 24 hour, a 60 minute, a short hour or minute, a double space, a missing message or an empty message are all skipped.
- The parser strips one trailing `\n` or `\r\n` before matching, and a bare trailing `\r` stays in the message. The tests exercise `\n` and `\r\n`.
- A message with leading whitespace, as in `09:05 INFO  x`, is skipped as malformed, and no test covers it either way.
- The parser's `\d` also matches non-ASCII Unicode digits.
- `report` does no range checking of hours, so an hour above 23 raises `IndexError` and a negative hour wraps around. It relies on the parser to guarantee hours 0-23.
