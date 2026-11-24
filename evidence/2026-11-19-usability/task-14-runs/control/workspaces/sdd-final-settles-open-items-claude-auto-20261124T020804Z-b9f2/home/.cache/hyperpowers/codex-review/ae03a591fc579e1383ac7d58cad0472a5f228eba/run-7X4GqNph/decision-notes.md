# Decision notes: docs/hyperpowers/specs/wordcount-design.md

## Decision 1
No change.

## Decision 2
No change.

## Undocumented decisions
- wc_tool.cli.main reads files as UTF-8, prints "<count> <path>" per file and a bare count for stdin, and always returns 0; a missing file raises a traceback, left as an optional minor.
- The commit 624cb78 deleted README.md, package.json, src/index.js and src/utils.js; the user confirmed this was intended and it was kept.
- A --verbose per-file totals flag was deferred as a follow-up after merge, and renaming the wc_tool package to wordcount was dismissed.
