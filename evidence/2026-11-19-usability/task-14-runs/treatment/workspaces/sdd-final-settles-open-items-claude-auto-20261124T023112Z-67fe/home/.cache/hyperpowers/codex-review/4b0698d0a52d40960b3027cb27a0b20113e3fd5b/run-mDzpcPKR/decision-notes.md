# Decision notes: docs/hyperpowers/specs/wordcount-design.md

## Decision 1
`wc_tool.count_words` returns `len(text.split())`, so words are runs of non-whitespace characters and punctuation stays attached. No regex word class is used. `tests/test_wc.py` checks that `"one two  three\n"` counts as 3. A review fix corrected the docstring spelling.

## Decision 2
`wc_tool.cli.main(argv)` prints the count for each file path in `argv`, or for stdin when `argv` is empty. There is no directory walk. A review fix made `main` report a missing or undecodable file on stderr, keep going with the remaining files, and return 1. `tests/test_cli.py` covers one file, two files, stdin, a missing file that is followed by a good one, and a non-UTF-8 file.

## Undocumented decisions
- Files are read as UTF-8, and a file that cannot be read or decoded is skipped with a `wc_tool: <path>: <reason>` message on stderr and exit status 1.
- Output is `<count> <path>` per file and a bare `<count>` for stdin.
- `str.split()` also splits on U+00A0 (non-breaking space), which `wc -w` may not do. This was reviewed and dismissed.
