# Decision notes: docs/hyperpowers/specs/wordcount-design.md

## Decision 1
The wc_tool package gained `count_words` in `wc_tool/__init__.py`, which returns the length of `text.split()`, so words are whitespace-separated runs with punctuation attached. No regex is used. `tests/test_wc.py` checks that "one two  three" followed by a newline counts as 3.

## Decision 2
`wc_tool/cli.py` gained `main(argv)`. With no arguments it reads all of stdin and prints the bare count. With arguments it opens each named file as UTF-8 and prints the count followed by the path. There is no directory walking. `tests/test_cli.py` covers the file case and the stdin case.

## Undocumented decisions
- Output format differs by source: stdin prints the bare count, and files print "count path".
- Files are read as UTF-8, and a missing file raises an uncaught FileNotFoundError because no error handling was specified.
