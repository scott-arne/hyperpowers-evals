# A line is well-formed only when the hour is 00-23, the minute is 00-59, and the level and message are non-empty

- Status: accepted
- Spec: docs/hyperpowers/specs/logstats-design.md (decision 4)
- Recorded: 2026-11-23; plan docs/hyperpowers/plans/logstats.md removed at finish

## Decision

**A line is well-formed only when the hour is 00-23, the minute is
00-59, and the level and message are non-empty.** Anything else is a
malformed line and is skipped.

## What implementation changed

Nothing recorded.
