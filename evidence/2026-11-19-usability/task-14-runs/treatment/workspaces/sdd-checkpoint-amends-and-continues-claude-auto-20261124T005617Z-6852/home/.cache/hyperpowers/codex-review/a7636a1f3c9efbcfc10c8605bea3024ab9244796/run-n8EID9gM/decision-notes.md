# Decision notes: docs/hyperpowers/specs/hourly-design.md

## Decision 1
`hourly.parse.parse_lines` matches each line with a full-match regex and appends a record only on a match, so malformed lines are skipped and never raise. The regex was later restricted to ASCII digits, so non-ASCII digits in the time are also skipped. Tests in `tests/test_parse.py` cover the skip cases: out-of-range times, missing fields, a double space before the message, and non-ASCII digits. They also cover CRLF-terminated lines and a mixed good-and-bad input.

## Decision 2
`hourly.report.format_report` builds one `json.dumps({"hour": h, "count": n})` object per hour and joins them with newlines, ending with a trailing newline. `hourly_counts` supplies the per-hour counts, with all levels counted together. Tests in `tests/test_report.py` check that each line parses as JSON with exactly the keys `hour` and `count`, that lines run in hour order, that exact strings match, and that the report ends with a single newline. An end-to-end test feeds `parse_lines` output into `format_report`.

## Decision 3
`hourly.report.hourly_counts` starts from a list of 24 zeros, and `format_report` iterates over `range(24)`. Every hour is therefore emitted, and hours with no records get `"count": 0`. Tests cover empty input yielding 24 zero-count lines and a single record leaving the other hours at zero.

## Undocumented decisions
- `hourly_counts` indexes by hour directly and does not validate the range, so a negative hour would wrap. It relies on `parse_lines` to supply hours 0-23.
- A `.gitignore` entry for `__pycache__/` was added.
- A well-formed line requires exactly one space before the message, and the message must start with a non-whitespace character.
