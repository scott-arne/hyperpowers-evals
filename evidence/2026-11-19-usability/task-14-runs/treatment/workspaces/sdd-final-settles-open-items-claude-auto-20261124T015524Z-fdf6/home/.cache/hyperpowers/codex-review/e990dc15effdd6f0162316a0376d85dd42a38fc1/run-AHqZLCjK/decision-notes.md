# Decision notes: docs/hyperpowers/specs/wordcount-design.md

## Decision 1
The new `wc_tool` package implements this in `count_words` in `wc_tool/__init__.py`, which returns the length of `text.split()`. Splitting on any run of whitespace keeps punctuation attached to words. `tests/test_wc.py` checks that `"one two  three\n"` counts as 3. A later commit fixed a docstring typo in `count_words` and did not change its behavior.

## Decision 2
`main(argv)` in `wc_tool/cli.py` implements this. With no arguments it reads stdin and prints the bare count. With arguments it opens each named path as UTF-8 and prints `<count> <path>` per file. It does no directory walking. `tests/test_cli.py` covers the named-file case only, and the stdin branch has no test.

## Undocumented decisions
- Commit 003f223 deleted the existing `README.md`, `package.json`, `src/index.js` and `src/utils.js`, and no decision item or plan paragraph records the removal.
- `main` opens files as UTF-8 and lets a missing or unreadable file raise, which stops processing of the remaining files.
