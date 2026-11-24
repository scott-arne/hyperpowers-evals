# Decision notes: docs/hyperpowers/specs/wordcount-design.md

## Decision 1
The wc_tool package's count_words function returns len(text.split()), so a word is any run of non-whitespace characters and punctuation stays attached. No regex word class is used. tests/test_wc.py checks that "one two  three\n" counts as 3.

## Decision 2
wc_tool.cli.main(argv) prints the word count for each path in argv in the form "<count> <path>". With an empty argv it prints the count of stdin. A file that cannot be read (OSError or UnicodeDecodeError) gets a message on stderr, the loop continues, and main returns 1. Otherwise main returns 0. There is no directory walk. tests/test_cli.py covers a named file, stdin and a missing file.

## Undocumented decisions
- Unreadable or non-UTF-8 files are reported on stderr as "wc_tool: <path>: <error>" and make the exit status 1, while the remaining files are still counted.
- Files are opened as UTF-8.
