# Decision notes: docs/hyperpowers/specs/wordcount-design.md

## Decision 1
No change.

## Decision 2
No change.

## Undocumented decisions
- wc_tool.cli.main prints a bare count for stdin and "<count> <path>" per file, and lets a missing or unreadable file raise instead of reporting to stderr and continuing; the final review dismissed that open item.
