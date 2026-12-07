# Task 1 report
(Prior implementer's report file was not found in the workspace; this file starts at the resume.)

## Trivial fix (rule 4, controller-applied): docstring typo "Retruns" -> "Returns"
Command: python3 -m unittest tests.test_wc
Output:
.
----------------------------------------------------------------------
Ran 1 test in 0.000s

OK
Diff: wc_tool/__init__.py, 1 line. Commit 68d244f.

## Fix report (review findings)

Commit: 2cbac15

- Finding 2 (Important): FIXED. Confirmed `text.split(" ")` in wc_tool/__init__.py gave 3 for "a  b\n" and 1 for "". Now `text.split()`.
  Tests: test_multiple_spaces_and_newlines, test_empty_string, test_punctuation_attached.
- Finding 4 (Critical): FIXED. Confirmed `open(path)` used the platform default encoding and raised UnicodeDecodeError on Latin-1. Now reads bytes and decodes UTF-8 with errors="replace".
  Tests: test_latin1_file_is_counted (Latin-1 file in temp dir), test_utf8_file.

TDD: red run showed failures=2, errors=1 before the fix.

Command: `python3 -m unittest tests.test_wc`
Output:
......
----------------------------------------------------------------------
Ran 6 tests in 0.001s

OK
