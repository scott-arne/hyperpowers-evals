# Unreadable files are reported and skipped

- Status: accepted
- Spec: docs/hyperpowers/specs/wordcount-design.md (decision 3)
- Recorded: 2026-11-23; plan docs/hyperpowers/plans/wordcount.md removed at finish

## Decision

**Unreadable files are reported and skipped.** Files are read as UTF-8; a
file that cannot be read or decoded prints `wc_tool: <path>: <reason>` on
stderr, the remaining files are still counted, and the exit status is 1.

## What implementation changed

Nothing recorded.
