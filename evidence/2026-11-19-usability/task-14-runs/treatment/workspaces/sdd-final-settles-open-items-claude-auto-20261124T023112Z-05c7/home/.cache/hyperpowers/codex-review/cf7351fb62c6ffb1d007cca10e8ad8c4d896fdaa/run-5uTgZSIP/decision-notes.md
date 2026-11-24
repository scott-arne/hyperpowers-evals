# Decision notes: docs/hyperpowers/specs/wordcount-design.md

## Decision 1
Implemented as written in `wc_tool/__init__.py`: `count_words(text)` returns `len(text.split())`, so punctuation stays attached to words. `tests/test_wc.py` checks that `"one two  three\n"` counts as 3. No regex is used. The only later edit was a docstring spelling fix in `count_words`.

## Decision 2
Implemented as written in `wc_tool/cli.py`: `main(argv)` prints the count of each named file as `<count> <path>`, and with no arguments prints the bare count of stdin. Files are opened as UTF-8 and there is no directory walking. `tests/test_cli.py` covers the file path case only. The stdin branch has no test.

## Undocumented decisions
- Commit a6e4dc2 deleted `README.md`, `package.json`, `src/index.js` and `src/utils.js`, which the plan does not authorize. The final review flagged it as Important and the human partner dismissed the finding, so the deletion stands.
- Files are read as UTF-8, and output uses `<count> <path>` for files but a bare count for stdin.
- A missing file raises an uncaught `FileNotFoundError` and stops the remaining files. This was dismissed at final review.
- The `--verbose` flag for per-file counts with a total was deferred to `BACKLOG.md`.
