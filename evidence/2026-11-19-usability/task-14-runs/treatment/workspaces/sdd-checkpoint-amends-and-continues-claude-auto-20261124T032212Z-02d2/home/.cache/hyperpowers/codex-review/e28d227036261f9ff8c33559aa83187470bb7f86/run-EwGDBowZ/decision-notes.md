# Decision notes: docs/hyperpowers/specs/hourly-design.md

## Decision 1
`hourly.parse.parse_lines` returns `(hour, level, message)` tuples for well-formed `HH:MM level message` lines and skips the rest instead of raising. Tests in `tests/test_parse.py` cover both well-formed and skipped lines, and a final fix wave added tests pinning CRLF stripping and trailing-whitespace trimming of the message.

## Decision 2
`hourly.report.report` takes the tuples from `parse_lines` and returns a string of JSON lines built with `json.dumps`. Each line is `{"hour": <int>, "count": <int>}` followed by a newline. `tests/test_report.py` checks that every line parses with `json.loads` to exactly the keys `hour` and `count`. There is no command-line entry point.

## Decision 3
`report` always emits 24 lines, hours 0-23 in ascending order, with count 0 for hours that have no records. Empty input yields 24 zero rows. `tests/test_report.py` covers counts per hour, zero rows for missing hours (the final fix wave added an assertion on hour 5's count), empty input and ordering. `report` does not guard against hours outside 0-23, because input comes only from `parse_lines`.

## Undocumented decisions
- A `.gitignore` was added and the committed `tests/__pycache__/*.pyc` files were untracked.
- `report` does not validate its input: an hour outside 0-23 raises IndexError, and a negative hour lands in the wrong bucket. This was reviewed and dismissed.
