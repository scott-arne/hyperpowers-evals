# The CLI reads files named on the command line, or stdin

- Status: accepted
- Spec: docs/hyperpowers/specs/wordcount-design.md (decision 2)
- Recorded: 2026-11-23; notes from the branch diff by a subagent at finish; plan docs/hyperpowers/plans/wordcount.md removed at finish

## Decision

**The CLI reads files named on the command line, or stdin.** Rejected: a
directory walk, which nobody asked for.

## What implementation changed

The new `main(argv)` in `wc_tool/cli.py` prints the count and path for each file named in `argv`, or the bare count of stdin when `argv` is empty. It has no directory walk. `tests/test_cli.py` covers the file case with a temporary file that is removed by a cleanup.
