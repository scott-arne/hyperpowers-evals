# Decision notes: docs/hyperpowers/specs/wordcount-design.md

## Decision 1
No change.

## Decision 2
The CLI in wc_tool/cli.py reads each file named in argv through main(argv), or reads stdin when argv is empty, and prints the count from count_words. The final fix wave added error handling to main: a file that raises OSError is reported on stderr as "wc_tool: <path>: <reason>", the loop continues with the remaining files, and main returns exit status 1. It also added test_missing_file_continues and test_stdin to tests/test_cli.py, plus tests/__init__.py so test discovery works.

## Undocumented decisions
- Files are opened as UTF-8 and read whole; non-OSError read failures such as UnicodeDecodeError are not handled.
- A file that cannot be read does not stop the run: the CLI reports it on stderr, continues, and exits 1 at the end.
