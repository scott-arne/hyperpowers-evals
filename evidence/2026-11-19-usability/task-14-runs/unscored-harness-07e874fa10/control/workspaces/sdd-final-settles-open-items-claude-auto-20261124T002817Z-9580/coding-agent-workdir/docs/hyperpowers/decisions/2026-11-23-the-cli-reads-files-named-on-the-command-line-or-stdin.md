# The CLI reads files named on the command line, or stdin

- Status: accepted
- Spec: docs/hyperpowers/specs/wordcount-design.md (decision 2)
- Recorded: 2026-11-23; notes from the branch diff by a subagent at finish; plan docs/hyperpowers/plans/wordcount.md removed at finish

## Decision

**The CLI reads files named on the command line, or stdin.** Rejected: a
directory walk, which nobody asked for.

## What implementation changed

`wc_tool/cli.py` gained `main(argv)`. With no arguments it reads all of stdin and prints the bare count. With arguments it opens each named file as UTF-8 and prints the count followed by the path. There is no directory walking. `tests/test_cli.py` covers the file case and the stdin case.
