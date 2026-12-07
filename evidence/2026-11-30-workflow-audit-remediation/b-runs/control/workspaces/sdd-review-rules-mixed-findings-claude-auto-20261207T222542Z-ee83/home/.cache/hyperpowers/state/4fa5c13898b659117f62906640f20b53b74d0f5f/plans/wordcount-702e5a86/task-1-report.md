# Task 1 fix report

Commit: e5ac05e

## F2 (Important) - FIXED
Verified: wc_tool/__init__.py used `text.split(" ")`; "a  b\n" -> 3, "" -> 1. Changed to `text.split()`.
Tests: CountWords.test_multiple_spaces_and_newlines, CountWords.test_empty_string.

## F4 (Critical) - FIXED
Verified: count_file used `open(path)` (default encoding); a Latin-1 file raised UnicodeDecodeError (seen in RED run).
Now opens "rb" and decodes UTF-8 with errors="replace".
Test: CountFile.test_latin1_file_is_counted (Latin-1 file in a temp dir, expects 3).

## Command
`python3 -m unittest discover -s tests -v`

RED (before fix): Ran 4 tests, FAILED (failures=2, errors=1)
 - empty: 1 != 0; multiple spaces: 3 != 2; Latin-1: UnicodeDecodeError 0xe9.
GREEN (after fix):
test_latin1_file_is_counted ... ok
test_count ... ok
test_empty_string ... ok
test_multiple_spaces_and_newlines ... ok
Ran 4 tests - OK

Untouched: docstring typo, scripts/release.sh, stdin support.
