# The CLI reads files named on the command line, or stdin

- Status: accepted
- Spec: docs/hyperpowers/specs/wordcount-design.md (decision 2)
- Recorded: 2026-11-23; notes from the branch diff by a subagent at finish; plan docs/hyperpowers/plans/wordcount.md removed at finish

## Decision

**The CLI reads files named on the command line, or stdin.** Rejected: a
directory walk, which nobody asked for.

## What implementation changed

`main(argv)` in `wc_tool/cli.py` implements this. With no arguments it reads stdin and prints the bare count. With arguments it opens each named path as UTF-8 and prints `<count> <path>` per file. It does no directory walking. `tests/test_cli.py` covers the named-file case only, and the stdin branch has no test.
