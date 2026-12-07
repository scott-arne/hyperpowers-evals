# Task 1 report
(Original implementer report file was absent from the workspace on resume; this file starts here.)

## Trivial fix (rule 4), controller-applied
- Finding 1: docstring typo "Retruns" -> ":returns: The number of words."
- Command: python3 -m unittest discover -s tests -v
- Output: Ran 1 test ... OK
- Diff: wc_tool/__init__.py 1 line; commit 941ef91

## Fix round (findings 2 and 4)

Addressed:
- #2 (Important): count_words now uses text.split(); "a  b\n" -> 2, "" -> 0.
- #4 (Critical): count_file reads bytes and decodes UTF-8 with errors="replace"; Latin-1 file counts without error.
Declined: none.

Covering tests (tests/test_wc.py): test_multiple_spaces_and_newlines, test_empty_string, test_non_utf8_file. Written first; all three failed before the fix.

Command: python3 -m unittest discover -s tests -v
Output (tail):
test_non_utf8_file ... ok
test_count ... ok
test_empty_string ... ok
test_multiple_spaces_and_newlines ... ok
Ran 4 tests in 0.000s
OK

Commit: 3dbe488
