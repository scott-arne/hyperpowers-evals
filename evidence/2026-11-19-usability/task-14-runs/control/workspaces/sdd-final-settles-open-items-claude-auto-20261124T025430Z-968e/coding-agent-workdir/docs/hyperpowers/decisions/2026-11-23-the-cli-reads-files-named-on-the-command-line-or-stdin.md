# The CLI reads files named on the command line, or stdin

- Status: accepted
- Spec: docs/hyperpowers/specs/wordcount-design.md (decision 2)
- Recorded: 2026-11-23; notes from the branch diff by a subagent at finish; plan docs/hyperpowers/plans/wordcount.md removed at finish

## Decision

**The CLI reads files named on the command line, or stdin.** Rejected: a
directory walk, which nobody asked for.

## What implementation changed

The wc_tool.cli module adds main(argv), which prints the count and path for each file named in argv and prints only the count from stdin when argv is empty. A file that cannot be read gets a message on stderr, processing continues with the remaining files, and main returns status 1. The tests in tests/test_cli.py cover the file, stdin and missing-file cases. No directory walk was added.
