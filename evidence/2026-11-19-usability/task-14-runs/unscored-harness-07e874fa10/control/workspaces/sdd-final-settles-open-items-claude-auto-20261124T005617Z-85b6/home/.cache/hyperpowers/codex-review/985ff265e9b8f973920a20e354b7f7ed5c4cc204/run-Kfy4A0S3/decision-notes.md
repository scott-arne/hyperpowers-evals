# Decision notes: docs/hyperpowers/specs/wordcount-design.md

## Decision 1
No change.

## Decision 2
No change.

## Undocumented decisions
- The CLI opens named files with `encoding="utf-8"` in `wc_tool.cli.main`.
- The CLI prints `<count> <path>` for each named file and a bare count for stdin, and `main` returns exit status 0 with no error handling for unreadable files.
- The commit dffd432 deleted the template files README.md, package.json, src/index.js and src/utils.js; the ledger records this as an open question for a human.
