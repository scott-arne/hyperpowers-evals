# Decision notes: docs/hyperpowers/specs/hourly-design.md

## Decision 1
`hourly.parse.parse_lines` skips lines that do not match the `HH:MM level message` pattern and keeps yielding the rest, so a bad line never raises. Matching is strict: hours 00-23, minutes 00-59, ASCII digits only, a single space separator (a tab is rejected), and a non-blank message. Trailing `\r\n` is stripped before matching. `tests/test_parse.py` covers malformed lines, non-ASCII digits, blank messages, tab separators, CRLF endings, and good lines kept in order among bad ones.

## Decision 2
`hourly.report.format_jsonl` returns one `json.dumps({"hour": h, "count": c})` line per `(hour, count)` pair, keys in the order `hour`, `count`, each line ending in a newline. It uses the standard library only, and no command-line entry point was added. `tests/test_report.py` checks the exact line `{"hour": 9, "count": 2}` and an end-to-end run from raw lines through `parse_lines`, `hourly_counts` and `format_jsonl`.

## Decision 3
`hourly.report.hourly_counts` builds a 24-slot counter and returns `[(hour, count)]` for hours 0 through 23 in order, with count 0 for empty hours. Its docstring states that input hours must be 0-23, as `parse_lines` guarantees, and the function does not validate them. Tests cover empty input giving 24 zero pairs, counts landing in the right hours, and 24 output lines in the end-to-end case.
