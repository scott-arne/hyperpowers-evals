# The CLI reads files named on the command line, or stdin

- Status: accepted
- Spec: docs/hyperpowers/specs/wordcount-design.md (decision 2)
- Recorded: 2026-11-23; notes from the branch diff by a subagent at finish; plan docs/hyperpowers/plans/wordcount.md removed at finish

## Decision

**The CLI reads files named on the command line, or stdin.** Rejected: a
directory walk, which nobody asked for.

## What implementation changed

`main` in `wc_tool/cli.py` prints a count for each file named in `argv`, or reads stdin when `argv` is empty. It does not walk directories. `tests/test_cli.py` covers the file, stdin and missing-file cases.
