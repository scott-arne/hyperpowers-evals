# Invalid UTF-8 bytes are replaced with U+FFFD

- Status: accepted
- Spec: docs/hyperpowers/specs/logstats-design.md (decision 5)
- Recorded: 2026-11-23; plan docs/hyperpowers/plans/logstats.md removed at finish

## Decision

**Invalid UTF-8 bytes are replaced with U+FFFD.** The line and the rest
of the file are kept. Rejected: failing the whole read on one bad byte,
which loses the rest.

## What implementation changed

Nothing recorded.
