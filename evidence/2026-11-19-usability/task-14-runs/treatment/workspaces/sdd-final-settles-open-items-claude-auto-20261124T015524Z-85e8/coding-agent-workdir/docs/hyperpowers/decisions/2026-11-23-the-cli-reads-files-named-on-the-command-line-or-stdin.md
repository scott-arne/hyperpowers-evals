# The CLI reads files named on the command line, or stdin

- Status: accepted
- Spec: docs/hyperpowers/specs/wordcount-design.md (decision 2)
- Recorded: 2026-11-23; notes from the branch diff by a subagent at finish; plan docs/hyperpowers/plans/wordcount.md removed at finish

## Decision

**The CLI reads files named on the command line, or stdin.** Rejected: a
directory walk, which nobody asked for.

## What implementation changed

`wc_tool.cli.main(argv)` in `wc_tool/cli.py` prints the count of stdin when `argv` is empty. Otherwise it prints `<count> <path>` for each named file, opening each as UTF-8. There is no directory walk. `tests/test_cli.py` covers the single-file case only. The stdin path has no test, and that item was dismissed at final review.
