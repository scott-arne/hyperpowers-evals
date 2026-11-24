# Decision notes: docs/hyperpowers/specs/wordcount-design.md

## Decision 1
The `wc_tool` package adds `count_words`, which returns the length of `text.split()`. Words are therefore runs of non-whitespace characters, with punctuation left attached. `tests/test_wc.py` covers it with `CountWords.test_count`, which checks that "one two  three\n" counts as 3. No regex word class is used.

## Decision 2
`wc_tool/cli.py` adds `main(argv)`. With file paths it prints "<count> <path>" for each file. With no arguments it reads stdin and prints the bare count. `tests/test_cli.py` covers both paths: `Cli.test_file` and `Cli.test_stdin`. There is no directory walking.

## Undocumented decisions
- Files are opened with UTF-8 encoding, and `main` always returns exit status 0, including when it cannot read a file, which raises instead.
- Output format: stdin prints the bare count, and files print "<count> <path>".
