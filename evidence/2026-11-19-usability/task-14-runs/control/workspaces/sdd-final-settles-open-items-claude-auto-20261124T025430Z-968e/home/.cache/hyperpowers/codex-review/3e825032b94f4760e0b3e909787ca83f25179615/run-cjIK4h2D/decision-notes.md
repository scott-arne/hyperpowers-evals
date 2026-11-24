# Decision notes: docs/hyperpowers/specs/wordcount-design.md

## Decision 1
The wc_tool package adds count_words, which returns the length of the whitespace-split text, so punctuation stays attached to words. The tests in tests/test_wc.py cover empty input, whitespace-only input, and the attached-punctuation case ("don't stop." counts as 2). No regex word class is used.

## Decision 2
The wc_tool.cli module adds main(argv), which prints the count and path for each file named in argv and prints only the count from stdin when argv is empty. A file that cannot be read gets a message on stderr, processing continues with the remaining files, and main returns status 1. The tests in tests/test_cli.py cover the file, stdin and missing-file cases. No directory walk was added.

## Undocumented decisions
- Unreadable files are reported on stderr and skipped, and the exit status is 1 if any file failed; the spec does not cover error handling.
- Files are read as UTF-8, and non-UTF-8 decode errors are not caught.
