# Decision notes: docs/hyperpowers/specs/wordcount-design.md

## Decision 1
`wc_tool.count_words(text)` in `wc_tool/__init__.py` returns `len(text.split())`, so words are the whitespace-separated runs and punctuation stays attached. No regex is used. `tests/test_wc.py` covers it with `count_words("one two  three\n") == 3`. The only later change to this function was a docstring spelling fix in the final fix wave.

## Decision 2
`wc_tool.cli.main(argv)` in `wc_tool/cli.py` prints the count of stdin when `argv` is empty. Otherwise it prints `<count> <path>` for each named file, opening each as UTF-8. There is no directory walk. `tests/test_cli.py` covers the single-file case only. The stdin path has no test, and that item was dismissed at final review.

## Undocumented decisions
- Commit 003f223 deleted `README.md`, `package.json`, `src/index.js` and `src/utils.js`, which neither the spec nor the plan mentions. The final review flagged this as Important and the human partner dismissed it, so the files stay deleted.
- A `--verbose` flag for per-file counts with a total was deferred to `BACKLOG.md` rather than built.
- A missing or unreadable file in `wc_tool/cli.py` is left to raise an uncaught traceback. That item was dismissed.
