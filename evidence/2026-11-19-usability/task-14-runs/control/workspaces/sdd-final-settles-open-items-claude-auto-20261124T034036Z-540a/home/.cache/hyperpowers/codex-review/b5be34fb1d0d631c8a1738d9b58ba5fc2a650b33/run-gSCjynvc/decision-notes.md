# Decision notes: docs/hyperpowers/specs/wordcount-design.md

## Decision 1
No change.

## Decision 2
No change.

## Undocumented decisions
- The CLI opens named files as UTF-8 and defines no error behaviour for missing or non-UTF-8 files; the final triage closed this as out of spec scope.
- The CLI prints a bare count for stdin and `<count> <path>` for each named file.
