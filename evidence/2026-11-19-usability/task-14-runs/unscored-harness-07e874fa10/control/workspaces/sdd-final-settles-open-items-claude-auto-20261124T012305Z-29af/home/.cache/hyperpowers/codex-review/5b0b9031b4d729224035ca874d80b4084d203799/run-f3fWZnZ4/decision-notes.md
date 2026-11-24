# Decision notes: docs/hyperpowers/specs/wordcount-design.md

## Decision 1
The new `wc_tool` package implements `count_words(text)` in `wc_tool/__init__.py` as the length of `text.split()`, so words are runs of non-whitespace characters and punctuation stays attached. No regex word class is used. `tests/test_wc.py` covers the count for input with repeated spaces and a trailing newline.

## Decision 2
The new `main(argv)` in `wc_tool/cli.py` prints the count and path for each file named in `argv`, or the bare count of stdin when `argv` is empty. It has no directory walk. `tests/test_cli.py` covers the file case with a temporary file that is removed by a cleanup.

## Undocumented decisions
- `main` opens each named file as UTF-8 and lets a missing or undecodable file raise a raw traceback; the human partner dismissed adding error handling.
- Output format is `<count> <path>` per file and a bare `<count>` for stdin.
