# Log Statistics: Design

**Outcome:** implemented 2026-11-23 (logstats.md); 2 decisions under docs/hyperpowers/decisions/.

Parse `HH:MM level message` lines and report counts per hour, in two parts:
the parser (Stage 1) and the report (Stage 2).

## Decisions

1. **One record per line, `HH:MM level message`.** Malformed lines are
   skipped. Rejected: raising on a malformed line, which loses the rest.

2. **The report is a plain-text table, one row per hour that has records.**
   Rejected: JSON, which nobody reading the terminal wants.
