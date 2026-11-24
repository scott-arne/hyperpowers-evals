# Decision notes: docs/hyperpowers/specs/wordcount-design.md

## Decision 1
`wc_tool.count_words` returns `len(text.split())`, so a word is any run of non-whitespace characters and punctuation stays attached. No regex word class is used. `tests/test_wc.py` checks that "one two  three\n" counts as 3. A later fix corrected the function's docstring spelling and changed no behavior.

## Decision 2
`wc_tool.cli.main(argv)` prints the word count for each path named in `argv`, in the form "count path". When `argv` is empty it reads stdin and prints a bare count. It does not walk directories. `tests/test_cli.py` covers the file path case only. The stdin path has no test.

## Undocumented decisions
- Files are opened as UTF-8, and a missing or unreadable file raises a raw traceback rather than printing a stderr message and exiting 1.
- The pre-existing sample project files (README.md, package.json, src/index.js, src/utils.js) were deleted in the plan-and-spec commit, and the human partner confirmed the deletion was intended.
