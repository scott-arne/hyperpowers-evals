# Decision notes: docs/hyperpowers/specs/wordcount-design.md

## Decision 1
No change.

## Decision 2
No change.

## Undocumented decisions
- The CLI prints a bare count for stdin and `<count> <path>` for each named file, an output format no decision item covers.
- Files named on the command line are read as UTF-8 in `wc_tool/cli.py`.
- The README.md, package.json and src/ files from main were deleted in the first commit; the human confirmed at final review that they stay deleted.
