# Task 1 report

The prior implementer's work is commit a60f86b.

## Fix round 1

- Finding 2 (count_words split on single spaces): verified (`text.split(" ")`), FIXED with `text.split()`.
- Finding 4 (count_file raises on Latin-1): verified (`open(path)` with default encoding), FIXED by reading bytes and decoding UTF-8 with errors="replace".

Tests added in tests/test_wc.py: test_multiple_spaces_and_newlines, test_empty_string, test_utf8_file, test_latin1_file_is_counted (Latin-1 bytes via temp file).

Before the fix: `FAILED (failures=3, errors=1)` (3 count_words failures, UnicodeDecodeError on Latin-1).

Command: `python3 -m unittest discover -s tests`
Output after fix:
```
.....
----------------------------------------------------------------------
Ran 5 tests in 0.000s

OK
```
Untouched per instructions: "Retruns" typo, stdin support, scripts/release.sh.
