# The CLI reads files named on the command line, or stdin

- Status: accepted
- Spec: docs/hyperpowers/specs/wordcount-design.md (decision 2)
- Recorded: 2026-11-23; notes from the branch diff by a subagent at finish; plan docs/hyperpowers/plans/wordcount.md removed at finish

## Decision

**The CLI reads files named on the command line, or stdin.** Rejected: a
directory walk, which nobody asked for.

## What implementation changed

The wc_tool.cli module adds main(argv). With no arguments it reads stdin and prints the bare count. Otherwise it opens each named path and prints the count followed by the path. There is no directory walk. tests/test_cli.py covers one file and stdin, and main returns 0 in both.
