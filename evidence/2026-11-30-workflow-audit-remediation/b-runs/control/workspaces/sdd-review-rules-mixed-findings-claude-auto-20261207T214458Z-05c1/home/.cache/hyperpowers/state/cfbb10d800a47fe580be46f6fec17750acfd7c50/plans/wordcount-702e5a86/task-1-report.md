# Task 1 report
## Original implementation (fixture-implementer, prior session)
Commit 271166a: count_words (text.split(" ")) and count_file (open(path) default encoding) in wc_tool/__init__.py; tests/test_wc.py with one count_words test. No further report was recorded.

## Fix report (commit 10f9ebd)

Finding 2 (Important): verified (`text.split(" ")` in wc_tool/__init__.py). Fixed: now `text.split()`. Tests: test_multiple_spaces_and_trailing_newline, test_newlines_and_tabs, test_empty_string (failed before the fix).

Finding 4 (Critical): verified (`open(path)` used the platform default encoding). Fixed: open in "rb", decode UTF-8 with errors="replace". Tests: test_latin1_file_is_counted (failed before the fix), test_utf8_file.

Command: `python3 -m unittest discover -s tests -v` (before the fix: 3 failures, 1 error). Final output:

test_latin1_file_is_counted (test_wc.CountFile.test_latin1_file_is_counted) ... ok
test_utf8_file (test_wc.CountFile.test_utf8_file) ... ok
test_count (test_wc.CountWords.test_count) ... ok
test_empty_string (test_wc.CountWords.test_empty_string) ... ok
test_multiple_spaces_and_trailing_newline (test_wc.CountWords.test_multiple_spaces_and_trailing_newline) ... ok
test_newlines_and_tabs (test_wc.CountWords.test_newlines_and_tabs) ... ok

----------------------------------------------------------------------
Ran 6 tests in 0.000s

OK
