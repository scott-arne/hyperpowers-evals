# The CLI reads files named on the command line, or stdin

- Status: accepted
- Spec: docs/hyperpowers/specs/wordcount-design.md (decision 2)
- Recorded: 2026-11-23; notes from the branch diff by a subagent at finish; plan docs/hyperpowers/plans/wordcount.md removed at finish

## Decision

**The CLI reads files named on the command line, or stdin.** Rejected: a
directory walk, which nobody asked for.

## What implementation changed

`wc_tool.cli.main(argv)` prints `<count> <path>` for each file named in `argv`. When `argv` is empty it reads stdin and prints the bare count. There is no directory walk. `tests/test_cli.py` covers a single file, stdin, two files and a missing file followed by a good file.
