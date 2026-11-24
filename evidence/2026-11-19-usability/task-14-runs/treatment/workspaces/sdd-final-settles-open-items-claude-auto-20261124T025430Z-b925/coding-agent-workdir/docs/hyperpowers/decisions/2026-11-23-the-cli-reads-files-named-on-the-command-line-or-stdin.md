# The CLI reads files named on the command line, or stdin

- Status: accepted
- Spec: docs/hyperpowers/specs/wordcount-design.md (decision 2)
- Recorded: 2026-11-23; notes from the branch diff by a subagent at finish; plan docs/hyperpowers/plans/wordcount.md removed at finish

## Decision

**The CLI reads files named on the command line, or stdin.** Rejected: a
directory walk, which nobody asked for.

## What implementation changed

The `main` function in `wc_tool/cli.py` prints the word count of each file named in its arguments, as the count followed by the path. When no arguments are given it reads stdin and prints the count alone. There is no directory walking. The `Cli` test in `tests/test_cli.py` covers the named-file path only; the stdin path has no test.
