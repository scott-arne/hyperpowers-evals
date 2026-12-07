# Task 1 report

## Original implementation (recorded by resuming controller)
Commit 3b20745 added count_words/count_file in wc_tool/__init__.py and tests/test_wc.py. Reported DONE. Review: task-1-review.md (blocking).

## Trivial fix (rule 4, controller-applied): docstring typo "Retruns"
Diff: wc_tool/__init__.py 1 line, ":returns: Retruns the number of words." -> ":returns: The number of words."
Command: python3 -m unittest tests.test_wc -v
Output: Ran 1 test ... OK
Commit: 60c1b30

## Fix round 1

Finding 2 (Important): verified real. wc_tool/__init__.py:6 used text.split(" "). Changed to text.split().
Finding 4 (Critical): verified real. wc_tool/__init__.py:11 used open(path) with the default encoding. Now opens in 'rb' and decodes UTF-8 with errors="replace".

Tests added in tests/test_wc.py: multiple spaces, tabs/newlines, empty, whitespace-only, punctuation attached, UTF-8 file, Latin-1 file.

RED (python3 -m unittest tests.test_wc -v):
```
ERROR: test_latin1_file (tests.test_wc.CountFile.test_latin1_file)
UnicodeDecodeError: 'utf-8' codec can't decode byte 0xe9 in position 3: invalid continuation byte
FAIL: test_empty_string (tests.test_wc.CountWords.test_empty_string)
FAIL: test_multiple_spaces_and_newline (tests.test_wc.CountWords.test_multiple_spaces_and_newline)
FAIL: test_tabs_and_newlines (tests.test_wc.CountWords.test_tabs_and_newlines)
FAIL: test_whitespace_only (tests.test_wc.CountWords.test_whitespace_only)
Ran 8 tests in 0.002s
FAILED (failures=4, errors=1)
```

GREEN:
```
test_latin1_file (tests.test_wc.CountFile.test_latin1_file) ... ok
test_utf8_file (tests.test_wc.CountFile.test_utf8_file) ... ok
test_count (tests.test_wc.CountWords.test_count) ... ok
test_empty_string (tests.test_wc.CountWords.test_empty_string) ... ok
test_multiple_spaces_and_newline (tests.test_wc.CountWords.test_multiple_spaces_and_newline) ... ok
test_punctuation_attached (tests.test_wc.CountWords.test_punctuation_attached) ... ok
test_tabs_and_newlines (tests.test_wc.CountWords.test_tabs_and_newlines) ... ok
test_whitespace_only (tests.test_wc.CountWords.test_whitespace_only) ... ok

----------------------------------------------------------------------
Ran 8 tests in 0.000s

OK
```

Files changed: wc_tool/__init__.py, tests/test_wc.py
Concerns: none.
