# Decision notes: docs/hyperpowers/specs/hourly-design.md

## Decision 1
`hourly.parse.parse_lines` matches each line against a single anchored regex and skips any line that does not match, never raising. Tests in `tests/test_parse.py` (`test_malformed_lines_skipped`, `test_bad_lines_do_not_stop_good_ones`) cover bad lines and check that good lines around them are still returned. As a consequence, `parse_lines` only emits hours 0-23, an invariant `format_report` relies on. Deferred minors on the parser: a dead `if message` check after `rstrip`, trailing message spaces trimmed, `\d` matching Unicode digits, and lines with a double space or tab before the message being skipped.

## Decision 2
`hourly.report.format_report` returns one `json.dumps({"hour": H, "count": N})` object per line, each followed by a newline. It does no file I/O and has no CLI. `tests/test_report.py` checks the exact line text and parses each line back with `json.loads`.

## Decision 3
`format_report` keeps a 24-slot counter and always emits hours 0 through 23 in ascending order, with count 0 for hours that have no records. `tests/test_report.py` covers this in `test_zero_count_hours`, `test_ascending_order_and_24_lines` and `test_empty_input`, which expects 24 zero lines. A deferred minor: `format_report` does no range check on hours, so a negative hour would wrap and one above 23 would raise `IndexError`; it relies on `parse_lines` output.

## Undocumented decisions
- `hourly/parse.py` rejects hours above 23 and minutes above 59 in its regex, and trims trailing whitespace from the message, so a line whose message is only whitespace is skipped.
- `format_report` does not validate its input range and trusts `parse_lines` output.
- The tests use stdlib `unittest` because pytest is not installed.
