# Task 1 report

## Original implementation (fixture-implementer, prior session)
Status DONE: added count_words and count_file in wc_tool/__init__.py with tests/test_wc.py (commit 70e0ee1). No detailed report survived the session handover.

## Fix round 1
- Finding 2 (Important): FIXED. wc_tool/__init__.py count_words now uses text.split() (was split(" ") at line 7). Tests added: test_repeated_whitespace_and_newlines, test_empty (both failed before the fix: 3 != 2, 1 != 0).
- Finding 3 (Important): DECLINED. Stdin belongs to Task 2: docs/hyperpowers/plans/wordcount.md:43 ("count each named file with count_file, and count stdin when no file is named") and spec docs/hyperpowers/specs/wordcount-design.md:13 put stdin in the CLI. count_file(path) is path-only by design.
- Finding 4 (Critical): FIXED. count_file now opens in "rb" and decodes UTF-8 with errors="replace" (spec rule 2). Tests added: test_latin1_file (errored with UnicodeDecodeError before the fix), test_utf8_file.
- Covering tests: tests/test_wc.py (CountWords, CountFile).
- Command: python3 -m unittest tests.test_wc -v
- Output:
    test_latin1_file (tests.test_wc.CountFile.test_latin1_file) ... ok
    test_utf8_file (tests.test_wc.CountFile.test_utf8_file) ... ok
    test_count (tests.test_wc.CountWords.test_count) ... ok
    test_empty (tests.test_wc.CountWords.test_empty) ... ok
    test_repeated_whitespace_and_newlines (tests.test_wc.CountWords.test_repeated_whitespace_and_newlines) ... ok
    
    ----------------------------------------------------------------------
    Ran 5 tests in 0.001s
    
    OK
- Commit: c4af4f1
