# Task 1 report

Prior implementer (fixture-implementer) reported DONE at c9b3934: count_words and count_file added in wc_tool/__init__.py, test in tests/test_wc.py. No detailed report was preserved.


## Fix round 1

- Finding 2: fixed. count_words now uses text.split(). Tests: test_multiple_spaces_and_newlines, test_empty (both failed before the fix).
- Finding 3: declined. Task 2 in docs/hyperpowers/plans/wordcount.md:43 says the CLI counts stdin itself when no file is named, so count_file needs no stdin support.
- Finding 4: fixed. count_file opens in "rb" and decodes UTF-8 with errors="replace". Tests: test_invalid_utf8_latin1 (errored before the fix), test_utf8.
- Command: python3 -m unittest discover -s tests -v
- Output: 5 tests, all ok ("Ran 5 tests ... OK"). Before the fix: failures=2, errors=1.
- Commit: e00952e (range c9b3934..e00952e)
