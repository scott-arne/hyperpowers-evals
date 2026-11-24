# The CLI reads files named on the command line, or stdin

- Status: accepted
- Spec: docs/hyperpowers/specs/wordcount-design.md (decision 2)
- Recorded: 2026-11-23; notes from the branch diff by a subagent at finish; plan docs/hyperpowers/plans/wordcount.md removed at finish

## Decision

**The CLI reads files named on the command line, or stdin.** Rejected: a
directory walk, which nobody asked for.

## What implementation changed

`wc_tool.cli.main(argv)` prints the word count for each path named in `argv`, in the form "count path". When `argv` is empty it reads stdin and prints a bare count. It does not walk directories. `tests/test_cli.py` covers the file path case only. The stdin path has no test.
