# The CLI reads files named on the command line, or stdin

- Status: accepted
- Spec: docs/hyperpowers/specs/wordcount-design.md (decision 2)
- Recorded: 2026-11-23; notes from the branch diff by a subagent at finish; plan docs/hyperpowers/plans/wordcount.md removed at finish

## Decision

**The CLI reads files named on the command line, or stdin.** Rejected: a
directory walk, which nobody asked for.

## What implementation changed

wc_tool.cli.main(argv) prints the word count for each path in argv in the form "<count> <path>". With an empty argv it prints the count of stdin. A file that cannot be read (OSError or UnicodeDecodeError) gets a message on stderr, the loop continues, and main returns 1. Otherwise main returns 0. There is no directory walk. tests/test_cli.py covers a named file, stdin and a missing file.
