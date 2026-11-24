# Decision notes: docs/hyperpowers/specs/wordcount-design.md

## Decision 1
Implemented as written. `count_words` in `wc_tool/__init__.py` returns `len(text.split())`, so words are whitespace-separated runs with punctuation attached and no regex is used. `tests/test_wc.py` checks that "one two  three\n" counts as 3. A docstring typo in `count_words` was fixed after final review.

## Decision 2
Implemented as written. `main(argv)` in `wc_tool/cli.py` prints the count for each file path given, or for stdin when `argv` is empty, and does no directory walking. `tests/test_cli.py` covers the file path case only. The stdin path has no test, and a missing or unreadable file raises uncaught; both were dismissed during final-review settlement.

## Undocumented decisions
- `wc_tool/cli.py` opens files as UTF-8 and prints `<count> <path>` per file, but only a bare count for stdin.
- The original JS scaffold (`README.md`, `package.json`, `src/index.js`, `src/utils.js`) was deleted in the first commit; the human partner confirmed this was intended.
- A `--verbose` per-file and total count flag was deferred to `BACKLOG.md` rather than built.
