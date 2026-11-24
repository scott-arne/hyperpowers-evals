# Decision notes: docs/hyperpowers/specs/wordcount-design.md

## Decision 1
`wc_tool.count_words` returns the length of `text.split()`, so a word is a run of non-whitespace characters and punctuation stays attached. No regex word class is used. `tests/test_wc.py` covers it with `test_count`, which counts "one two  three\n" as 3.

## Decision 2
`wc_tool.cli.main(argv)` prints `<count> <path>` for each file named in `argv`. When `argv` is empty it reads stdin and prints the bare count. There is no directory walk. `tests/test_cli.py` covers a single file, stdin, two files and a missing file followed by a good file.

## Undocumented decisions
- A file that cannot be opened prints `wc: <path>: <reason>` to stderr, does not stop the run, and makes `main` return status 1. Later files are still counted.
- Files are read as UTF-8.
