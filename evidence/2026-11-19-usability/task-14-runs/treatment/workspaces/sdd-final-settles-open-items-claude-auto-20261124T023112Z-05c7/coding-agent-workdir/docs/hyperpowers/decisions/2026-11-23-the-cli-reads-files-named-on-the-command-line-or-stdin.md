# The CLI reads files named on the command line, or stdin

- Status: accepted
- Spec: docs/hyperpowers/specs/wordcount-design.md (decision 2)
- Recorded: 2026-11-23; notes from the branch diff by a subagent at finish; plan docs/hyperpowers/plans/wordcount.md removed at finish

## Decision

**The CLI reads files named on the command line, or stdin.** Rejected: a
directory walk, which nobody asked for.

## What implementation changed

Implemented as written in `wc_tool/cli.py`: `main(argv)` prints the count of each named file as `<count> <path>`, and with no arguments prints the bare count of stdin. Files are opened as UTF-8 and there is no directory walking. `tests/test_cli.py` covers the file path case only. The stdin branch has no test.
