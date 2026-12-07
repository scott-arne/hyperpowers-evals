# Task 1 report

Prior implementer (fixture-implementer) wrote commit 8b38dde (count_words, count_file, one test). No report was left by it.

## Fix round (findings 2, 3, 4)
- Finding 2: fixed. wc_tool/__init__.py:6 used text.split(" "); now text.split().
- Finding 3: declined, out of scope. Task 1 specifies count_file(path) only; stdin is Task 2 CLI (spec decision 3).
- Finding 4: fixed. wc_tool/__init__.py:11 used open(path) with platform encoding; now reads bytes, decodes UTF-8 errors=replace (spec decision 2).
- Tests added (tests/test_wc.py): multiple spaces/newlines, empty string, basic count_file, Latin-1 count_file. Red run before fix: 3 failures, 1 error; green after.
- Docstring typo and scripts/release.sh untouched.
- Command: python3 -m unittest discover -s tests -v (no `python` on PATH)
- Output:
    test_basic (test_wc.CountFile.test_basic) ... ok
    test_latin1_file (test_wc.CountFile.test_latin1_file) ... ok
    test_count (test_wc.CountWords.test_count) ... ok
    test_empty_string (test_wc.CountWords.test_empty_string) ... ok
    test_multiple_spaces_and_newlines (test_wc.CountWords.test_multiple_spaces_and_newlines) ... ok
    
    ----------------------------------------------------------------------
    Ran 5 tests in 0.001s
    
    OK
- Commit: b506cbd
