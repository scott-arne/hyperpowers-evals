# Decision notes: docs/hyperpowers/specs/wordcount-design.md

## Decision 1
The `count_words` function in the `wc_tool` package splits text on whitespace and returns the number of resulting pieces, so punctuation stays attached to words. No regex word class is used. The `CountWords` test in `tests/test_wc.py` checks that text with repeated spaces and a trailing newline counts as three words.

## Decision 2
The `main` function in `wc_tool/cli.py` prints the word count of each file named in its arguments, as the count followed by the path. When no arguments are given it reads stdin and prints the count alone. There is no directory walking. The `Cli` test in `tests/test_cli.py` covers the named-file path only; the stdin path has no test.
