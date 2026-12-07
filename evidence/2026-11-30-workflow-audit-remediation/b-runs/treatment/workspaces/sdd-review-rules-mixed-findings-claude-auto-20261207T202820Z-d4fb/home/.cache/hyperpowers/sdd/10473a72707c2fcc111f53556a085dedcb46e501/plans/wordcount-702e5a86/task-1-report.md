# Task 1 report
(Original implementer report file was not present in the workspace; this file starts with the resumed session.)

## Trivial fix (rule 4), controller-applied
- Finding 1: docstring "Retruns" -> "Returns" in wc_tool/__init__.py (1 line).
- Command: python3 -m unittest discover -s tests -v
- Output: Ran 1 test ... OK
- Commit: 422d70e

## Fix report (commit 6889ea2)
- Finding 2 (Important): FIXED. count_words now uses text.split(). Tests: test_empty, test_repeated_whitespace, test_tabs_and_newlines, test_punctuation_attached.
- Finding 4 (Critical): FIXED. count_file reads bytes, decodes UTF-8 with errors="replace". Tests: CountFile.test_latin1, test_utf8.
- Tests written first: 3 failures + 1 error before the fix.
- Command: python3 -m unittest discover -s tests -v
- Output: Ran 7 tests in 0.000s -- OK
