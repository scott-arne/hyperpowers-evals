# Decision notes: docs/hyperpowers/specs/wordcount-design.md

## Decision 1
The new `wc_tool` package defines `count_words` in `wc_tool/__init__.py`, which returns the length of `text.split()`. Splitting on whitespace keeps punctuation attached to its word and does not use a regex word class. `CountWords.test_count` in `tests/test_wc.py` checks that `"one two  three\n"` counts as 3 words. The final-review fix wave corrected a docstring typo in `count_words` and did not change its behavior.

## Decision 2
`main(argv)` in `wc_tool/cli.py` reads each path named in `argv` as UTF-8 and prints `<count> <path>`. When `argv` is empty it reads `sys.stdin` and prints only the count. It does not walk directories. `tests/test_cli.py` covers both paths: `test_file` uses a temporary file that is removed afterward and asserts the full output line, and `test_stdin` patches `sys.stdin`.

## Undocumented decisions
- A missing or unreadable file is not handled in `main`, so it raises an uncaught exception with a traceback. The final reviewer noted this as optional and out of spec.
- `main` always returns exit status 0 and opens files as UTF-8.
