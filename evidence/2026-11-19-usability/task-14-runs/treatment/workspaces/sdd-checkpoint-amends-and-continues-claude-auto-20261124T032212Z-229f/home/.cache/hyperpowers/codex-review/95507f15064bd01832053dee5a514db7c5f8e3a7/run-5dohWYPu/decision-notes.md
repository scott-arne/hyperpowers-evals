# Decision notes: docs/hyperpowers/specs/hourly-design.md

## Decision 1
`hourly.parse.parse_lines` implements this: each line is matched in full against a single regular expression for `HH:MM level message`, and lines that do not match are dropped, so the function never raises on bad input. `tests/test_parse.py` covers well-formed lines, boundary times, a list of malformed shapes that must yield an empty result, and a mixed input in which the good lines survive.

## Decision 2
`hourly.report.format_jsonl` renders each `(hour, count)` pair as a `{"hour": H, "count": N}` line using `json.dumps` with default separators, newline-terminated and in input order. `tests/test_report.py` asserts the exact output text and that empty input gives an empty string. No CSV or text-table code exists.

## Decision 3
`hourly.report.hourly_counts` starts from 24 zeroed slots, increments the slot for each record's hour, and returns `(hour, count)` pairs for hours 0-23 in order. Empty input therefore yields 24 `(h, 0)` pairs, which `tests/test_report.py` checks along with counts across several hours.

## Undocumented decisions
- `parse_lines` accepts only zero-padded two-digit hours 00-23 and minutes 00-59, with spaces as the only separator, so tab-separated lines are skipped.
- `hourly_counts` does no range checking: an hour above 23 raises IndexError and a negative hour wraps into another slot. `parse_lines` cannot produce such hours.
