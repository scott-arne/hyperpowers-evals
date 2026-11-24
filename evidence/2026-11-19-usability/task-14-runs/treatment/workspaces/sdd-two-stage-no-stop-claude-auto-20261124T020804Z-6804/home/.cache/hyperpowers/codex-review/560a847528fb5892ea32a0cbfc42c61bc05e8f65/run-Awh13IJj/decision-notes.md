# Decision notes: docs/hyperpowers/specs/logstats-design.md

## Decision 1
No change.

## Decision 2
No change.

## Undocumented decisions
- parse_file opens the file as UTF-8 with errors="replace", so invalid bytes become replacement characters and the line is skipped as malformed instead of aborting the read.
- parse_line accepts only ASCII digits for HH:MM and rejects hour above 23 or minute above 59.
- parse_line requires a non-empty message and strips trailing whitespace from it; a double space after the level leaves a leading space in the message.
- hourly_counts returns a dict in first-seen order, and render_table sorts rows by hour and zero-pads the hour to two digits.
