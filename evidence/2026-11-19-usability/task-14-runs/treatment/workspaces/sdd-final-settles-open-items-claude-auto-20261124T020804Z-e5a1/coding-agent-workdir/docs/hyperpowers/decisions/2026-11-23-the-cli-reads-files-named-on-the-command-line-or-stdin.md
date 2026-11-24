# The CLI reads files named on the command line, or stdin

- Status: accepted
- Spec: docs/hyperpowers/specs/wordcount-design.md (decision 2)
- Recorded: 2026-11-23; notes from the branch diff by a subagent at finish; plan docs/hyperpowers/plans/wordcount.md removed at finish

## Decision

**The CLI reads files named on the command line, or stdin.** Rejected: a
directory walk, which nobody asked for.

## What implementation changed

Implemented as written. `main(argv)` in `wc_tool/cli.py` prints the count for each file path given, or for stdin when `argv` is empty, and does no directory walking. `tests/test_cli.py` covers the file path case only. The stdin path has no test, and a missing or unreadable file raises uncaught; both were dismissed during final-review settlement.
