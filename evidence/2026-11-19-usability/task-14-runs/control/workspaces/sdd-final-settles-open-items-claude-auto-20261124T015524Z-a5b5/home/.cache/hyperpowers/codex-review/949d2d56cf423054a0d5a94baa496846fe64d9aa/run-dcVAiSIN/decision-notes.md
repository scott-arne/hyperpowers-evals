# Decision notes: docs/hyperpowers/specs/wordcount-design.md

## Decision 1
The wc_tool package adds count_words, which returns the length of the text split on whitespace using str.split with no arguments. Punctuation stays attached to words and no regex is used. The test CountWords.test_count in tests/test_wc.py checks that repeated spaces and a trailing newline yield a count of 3.

## Decision 2
The wc_tool.cli module adds main(argv). With no arguments it reads stdin and prints the bare count. Otherwise it opens each named path and prints the count followed by the path. There is no directory walk. tests/test_cli.py covers one file and stdin, and main returns 0 in both.

## Undocumented decisions
- Files are opened with UTF-8 encoding in the CLI.
- main always returns status 0, and an unreadable path raises instead of returning a nonzero status.
- Output differs by source: stdin prints the count alone, while each file prints "count path".
