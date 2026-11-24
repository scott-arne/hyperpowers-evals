# The CLI reads files named on the command line, or stdin

- Status: accepted
- Spec: docs/hyperpowers/specs/wordcount-design.md (decision 2)
- Recorded: 2026-11-23; notes from the branch diff by a subagent at finish; plan docs/hyperpowers/plans/wordcount.md removed at finish

## Decision

**The CLI reads files named on the command line, or stdin.** Rejected: a
directory walk, which nobody asked for.

## What implementation changed

The CLI in wc_tool/cli.py reads each file named in argv through main(argv), or reads stdin when argv is empty, and prints the count from count_words. The final fix wave added error handling to main: a file that raises OSError is reported on stderr as "wc_tool: <path>: <reason>", the loop continues with the remaining files, and main returns exit status 1. It also added test_missing_file_continues and test_stdin to tests/test_cli.py, plus tests/__init__.py so test discovery works.
