# Decision notes: docs/hyperpowers/specs/wordcount-design.md

## Decision 1
No change.

## Decision 2
No change.

## Undocumented decisions
- `wc_tool.cli.main` does not handle a missing or unreadable file; it raises the open error, and this was dismissed at the final review.
- The initial commit removed README.md, package.json, src/index.js and src/utils.js, and the partner confirmed the deletion stands.
- The package is named `wc_tool`; a rename to `wordcount` was dismissed.
