# Decision notes: docs/hyperpowers/specs/wordcount-design.md

## Decision 1
No change.

## Decision 2
No change.

## Undocumented decisions
- `wc_tool.cli.main` prints `<count> <path>` per file but only the bare count for stdin, and opens files with `encoding="utf-8"`.
