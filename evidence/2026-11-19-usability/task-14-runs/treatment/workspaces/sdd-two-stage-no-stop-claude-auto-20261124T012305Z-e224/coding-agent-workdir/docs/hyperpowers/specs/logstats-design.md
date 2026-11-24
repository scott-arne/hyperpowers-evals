# Log Statistics: Design

**Outcome:** implemented 2026-11-23 (logstats.md); 5 decisions under docs/hyperpowers/decisions/.

Parse `HH:MM level message` lines and report counts per hour, in two parts:
the parser (Stage 1) and the report (Stage 2).

## Decisions

1. **One record per line, `HH:MM level message`.** Malformed lines are
   skipped. Rejected: raising on a malformed line, which loses the rest.

2. **The report is a plain-text table, one row per hour that has records.**
   Rejected: JSON, which nobody reading the terminal wants.

3. **The hour is an integer in records and counts.** `render_table`
   zero-pads it to two digits.

4. **A line is well-formed only when the hour is 00-23, the minute is
   00-59, and the level and message are non-empty.** Anything else is a
   malformed line and is skipped.

5. **Invalid UTF-8 bytes are replaced with U+FFFD.** The line and the rest
   of the file are kept. Rejected: failing the whole read on one bad byte,
   which loses the rest.
