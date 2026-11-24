# Decision notes: docs/hyperpowers/specs/wordcount-design.md

## Decision 1
`wc_tool.count_words` returns `len(text.split())`, so words are whitespace-separated runs and punctuation stays attached. `tests/test_wc.py` checks `"one two  three\n"` counts as 3. No regex word class is used. A later commit fixed a docstring typo in `count_words` and changed no behavior.

## Decision 2
`wc_tool.cli.main(argv)` prints `<count> <path>` for each file named in `argv`, and prints the bare count of stdin when `argv` is empty. It does no directory walking. `tests/test_cli.py` covers the single-file case only. The stdin path has no test.

## Undocumented decisions
- Files are opened with `encoding="utf-8"`, and a missing, unreadable or non-UTF-8 file raises out of `main` with no handling.
- The base `README.md` and `package.json` were deleted in the first plan commit, outside the plan, and the final review kept the deletion.
