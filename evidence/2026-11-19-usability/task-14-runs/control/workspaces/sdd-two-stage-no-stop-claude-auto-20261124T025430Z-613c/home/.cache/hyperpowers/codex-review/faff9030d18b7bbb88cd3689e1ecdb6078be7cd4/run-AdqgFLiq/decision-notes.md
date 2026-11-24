# Decision notes: docs/hyperpowers/specs/logstats-design.md

## Decision 1
The `logstats.parse` module implements this: `parse_line` returns an `(hour, level, message)` tuple for a well-formed `HH:MM level message` line and None otherwise, and `parse_file` keeps every non-None result in order, so malformed lines are skipped. Beyond the spec, `parse_line` tolerates a trailing newline and treats hours above 23, minutes above 59 and non-ASCII-digit times as malformed. The hour in a record is an int from 0 to 23. After final review, `parse_file` opens the file with `errors="replace"`, so invalid UTF-8 bytes no longer abort the parse. The tests cover this in `ParseLineTest` and `ParseFileTest`, including an invalid-UTF-8 test and an empty-file test.

## Decision 2
The `logstats.report` module implements this. `hourly_counts` returns a dict of hour to count that holds only hours with at least one record. `render_table` renders `HH  count` rows with a zero-padded hour, sorted by hour and joined by newlines. An empty counts dict renders as an empty string. The tests in `tests/test_report.py` cover counting, absent hours, ordering, padding, boundary hours and empty input.

## Undocumented decisions
- The hour in a parsed record is an int from 0 to 23, chosen by the controller during the pre-flight scan because the plan left its type unstated.
- Leading whitespace before `HH:MM` is accepted by `parse_line`, and this is untested (a deferred minor in the ledger).
