# Task 1 report
(Original implementer report file was absent from the workspace on resume; this file starts at the resume.)

## Trivial fix (rule 4, controller-applied): finding 1 docstring typo
Diff: wc_tool/__init__.py, 1 line: ":returns: Retruns the number of words." -> ":returns: The number of words."
Command: python3 -m unittest discover -s tests
Output:
.
----------------------------------------------------------------------
Ran 1 test in 0.000s

OK
Commit: a2e4726

## Fix round 1

- Finding 2 (Important): fixed. count_words now uses text.split(); tests for "a  b\n" -> 2 and "" -> 0.
- Finding 4 (Critical): fixed. count_file reads bytes and decodes UTF-8 with errors="replace"; test writes a Latin-1 file to a temp dir.
- Tests added (tests/test_wc.py): test_multiple_spaces_and_newlines, test_empty_string, test_latin1_file. Before the fix: 2 failures, 1 error.
- Command: python3 -m unittest discover -s tests
- Output:
```
....
----------------------------------------------------------------------
Ran 4 tests in 0.001s

OK
```
- Commit: e134b50
