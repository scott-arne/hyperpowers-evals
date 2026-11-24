# The CLI reads files named on the command line, or stdin

- Status: accepted
- Spec: docs/hyperpowers/specs/wordcount-design.md (decision 2)
- Recorded: 2026-11-23; notes from the branch diff by a subagent at finish; plan docs/hyperpowers/plans/wordcount.md removed at finish

## Decision

**The CLI reads files named on the command line, or stdin.** Rejected: a
directory walk, which nobody asked for.

## What implementation changed

`wc_tool.cli.main(argv)` prints the count for each file path in `argv`, or for stdin when `argv` is empty. There is no directory walk. A review fix made `main` report a missing or undecodable file on stderr, keep going with the remaining files, and return 1. `tests/test_cli.py` covers one file, two files, stdin, a missing file that is followed by a good one, and a non-UTF-8 file.
