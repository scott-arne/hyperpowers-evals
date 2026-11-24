# Decision notes: docs/hyperpowers/specs/hourly-design.md

## Decision 1
`hourly.parse.parse_lines` matches each line against a full-line pattern for `HH:MM level message` and appends a record only on a match; non-matching lines are dropped without raising. `tests/test_parse.py::test_malformed_skipped` covers empty, out-of-range hour or minute, short hour, missing message, and non-numeric lines. The parser also strips trailing whitespace and the line ending before matching. Deferred minor: the hour pattern uses `\d`, which accepts Unicode digits, and no test covers tab or multi-space separators.

## Decision 2
`hourly.report.format_report` returns one `json.dumps({"hour": H, "count": N})` per hour, each followed by a newline. `tests/test_report.py` checks that every line parses with `json.loads` and that the output ends with a newline. The exact-keys test inspects the lines of a single-record report only. Decision 2 was added to the spec at the Task 2 checkpoint, and the plan gained Task 3 to implement it.

## Decision 3
`format_report` keeps a 24-slot counter, increments the slot for each record's hour across all levels, and emits all 24 hours in ascending order. `tests/test_report.py` covers the empty list giving 24 zero-count lines, per-hour counts across several levels with zeros elsewhere, and hours ordered 0 through 23. Deferred minor: `format_report` has no range guard on the hour, since it relies on `parse_lines` returning hours 0-23.
