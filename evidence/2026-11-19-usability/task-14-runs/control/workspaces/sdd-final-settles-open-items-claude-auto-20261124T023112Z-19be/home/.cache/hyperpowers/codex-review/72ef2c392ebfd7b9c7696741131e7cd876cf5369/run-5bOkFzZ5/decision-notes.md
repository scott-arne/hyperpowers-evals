# Decision notes: docs/hyperpowers/specs/wordcount-design.md

## Decision 1
No change.

## Decision 2
No change.

## Undocumented decisions
- The CLI in `wc_tool/cli.py` opens named files as UTF-8 and prints `<count> <path>` per file, but a bare `<count>` for stdin.
