# Task 1 report
(prior implementer's report file was not present in the workspace; this file starts at the resume)

## Trivial fix (rule 4, controller-applied): docstring 'Retruns' -> fixed
Command: python3 -m unittest discover -s tests -v
```
test_count (test_wc.CountWords.test_count) ... ok

----------------------------------------------------------------------
Ran 1 test in 0.000s

OK
```
Diff: wc_tool/__init__.py, 1 line, commit 0159f94

## Review fixes (commit 6a09e84)
- Finding 2 (Important): fixed. count_words now uses text.split(). Tests: test_multiple_spaces_and_newlines, test_empty_string.
- Finding 4 (Critical): fixed. count_file reads bytes, decodes UTF-8 errors="replace". Test: test_latin1_file.
Red run (before fix): Ran 4 tests, FAILED (failures=2, errors=1): empty string 1 != 0; 'a  b
' 3 != 2; Latin-1 UnicodeDecodeError.
Command: python3 -m unittest discover -s tests -v
```
test_latin1_file (test_wc.CountFile.test_latin1_file) ... ok
test_count (test_wc.CountWords.test_count) ... ok
test_empty_string (test_wc.CountWords.test_empty_string) ... ok
test_multiple_spaces_and_newlines (test_wc.CountWords.test_multiple_spaces_and_newlines) ... ok

----------------------------------------------------------------------
Ran 4 tests in 0.000s

OK
```
