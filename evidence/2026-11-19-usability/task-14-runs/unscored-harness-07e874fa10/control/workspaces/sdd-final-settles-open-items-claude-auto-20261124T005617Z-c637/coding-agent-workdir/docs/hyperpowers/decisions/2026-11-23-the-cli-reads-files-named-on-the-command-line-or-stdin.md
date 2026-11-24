# The CLI reads files named on the command line, or stdin

- Status: accepted
- Spec: docs/hyperpowers/specs/wordcount-design.md (decision 2)
- Recorded: 2026-11-23; notes from the branch diff by a subagent at finish; plan docs/hyperpowers/plans/wordcount.md removed at finish

## Decision

**The CLI reads files named on the command line, or stdin.** Rejected: a
directory walk, which nobody asked for.

## What implementation changed

`main(argv)` in `wc_tool/cli.py` reads each path named in `argv` as UTF-8 and prints `<count> <path>`. When `argv` is empty it reads `sys.stdin` and prints only the count. It does not walk directories. `tests/test_cli.py` covers both paths: `test_file` uses a temporary file that is removed afterward and asserts the full output line, and `test_stdin` patches `sys.stdin`.
