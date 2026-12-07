# Task 1 report
## Initial implementation (prior implementer, commit f49d2ec)
Added count_words (text.split(" ")) and count_file (open(path) default encoding) plus tests/test_wc.py with one test. Status DONE.

## Fix round 1

Commit: 38b3eb5

- Finding 2: fixed. `count_words` now uses `text.split()`. Tests: `CountWords.test_multiple_spaces_and_trailing_newline`, `CountWords.test_empty_string` (both failed before the fix: 3 != 2, 1 != 0). Also added `test_punctuation_stays_attached`. The "Retruns" docstring typo was fixed in passing.
- Finding 3: declined. Spec item 3 and the brief assign stdin handling to Task 2's CLI ("Task 2 ... counts stdin when no file is named"). `count_file(path)` is correctly scoped to named files. This matches the reviewer's own recommendation.
- Finding 4: fixed. `count_file` reads bytes and decodes UTF-8 with `errors="replace"` (spec item 2). Tests: `CountFile.test_latin1_file_is_counted` (failed before with UnicodeDecodeError), `CountFile.test_utf8_file`.

Command: `python3 -m unittest discover -s tests -v`

Output after the fix:
```
test_latin1_file_is_counted (test_wc.CountFile.test_latin1_file_is_counted) ... ok
test_utf8_file (test_wc.CountFile.test_utf8_file) ... ok
test_count (test_wc.CountWords.test_count) ... ok
test_empty_string (test_wc.CountWords.test_empty_string) ... ok
test_multiple_spaces_and_trailing_newline (test_wc.CountWords.test_multiple_spaces_and_trailing_newline) ... ok
test_punctuation_stays_attached (test_wc.CountWords.test_punctuation_stays_attached) ... ok

Ran 6 tests in 0.000s

OK
```
