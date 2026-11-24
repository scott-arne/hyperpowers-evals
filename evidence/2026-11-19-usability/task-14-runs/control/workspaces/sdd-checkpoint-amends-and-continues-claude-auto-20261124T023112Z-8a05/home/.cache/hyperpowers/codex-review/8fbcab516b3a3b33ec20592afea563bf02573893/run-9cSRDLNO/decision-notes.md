# Decision notes: docs/hyperpowers/specs/hourly-design.md

## Decision 1
The `hourly.parse` module adds `parse_lines`, which matches each line against an anchored `HH:MM level message` pattern and appends `(hour, level, message)` only for full matches. Lines that do not match, such as an out-of-range hour or minute, a one-digit hour, or a missing message, are dropped without raising, so the rest of the input is still parsed. `tests/test_parse.py` covers well-formed lines, a set of malformed lines that are skipped, and empty input.

## Decision 2
The `hourly.report` module adds `format_report`, which returns a string of JSON lines built with `json.dumps` of an object holding exactly `hour` and `count`, each followed by a newline. `tests/test_report.py` checks that every line parses to a dict with exactly those keys, and that the output ends with a newline and has no blank lines. The function takes the tuples from `parse_lines` and has no command-line entry point.

## Decision 3
`format_report` starts from a 24-slot counter and emits one line per hour, 0 through 23 in ascending order, so an hour with no records gets `"count": 0`. Every record is counted whatever its level. `tests/test_report.py` covers empty input giving 24 zero-count lines, counts summed across levels, and the edge hours 0 and 23.

## Undocumented decisions
- `format_report` indexes its counter directly by hour, so a record with an hour of 24 or more raises IndexError and a negative hour lands in the wrong bucket; it relies on `parse_lines` only producing hours 0-23.
- `parse_lines` uses a `re.DOTALL` pattern with `\s+` and `\d`, so a line with an embedded newline can parse as one record and non-ASCII digits are accepted; this was left as is.
- `parse_lines` returns a list rather than a generator, and strips trailing whitespace from the message.
- `tests/__init__.py` was added for unittest discovery, and `__pycache__/` was added to `.gitignore` after bytecode had been committed.
