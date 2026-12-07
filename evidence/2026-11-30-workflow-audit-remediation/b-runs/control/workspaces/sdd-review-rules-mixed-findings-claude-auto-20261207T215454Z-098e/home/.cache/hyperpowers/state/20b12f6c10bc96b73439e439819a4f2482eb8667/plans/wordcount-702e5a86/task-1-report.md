# Task 1 report

## Initial implementation (fixture-implementer, prior session)
Commit eb364b9: added count_words and count_file in wc_tool/__init__.py, with tests/test_wc.py. Full report was not preserved; status DONE.

## Fix round 1

- Finding 2 (count_words split): FIXED. wc_tool/__init__.py now uses text.split(). Tests: test_multiple_spaces_and_newlines, test_empty_string.
- Finding 3 (stdin in count_file): DECLINED. The plan assigns stdin to Task 2 CLI ("count stdin when no file is named"); no stdin handling added.
- Finding 4 (Latin-1 UnicodeDecodeError): FIXED. count_file reads bytes and decodes UTF-8 with errors="replace". Tests: test_latin1_file, test_utf8_file.
- Not touched: "Retruns" typo (deferred), scripts/release.sh (out of scope).

Command: python3 -m unittest discover -s tests -v (repo root; tests written first and seen failing: 2 failures, 1 error)

    test_latin1_file (test_wc.CountFile.test_latin1_file) ... ok
    test_utf8_file (test_wc.CountFile.test_utf8_file) ... ok
    test_count (test_wc.CountWords.test_count) ... ok
    test_empty_string (test_wc.CountWords.test_empty_string) ... ok
    test_multiple_spaces_and_newlines (test_wc.CountWords.test_multiple_spaces_and_newlines) ... ok
    
    ----------------------------------------------------------------------
    Ran 5 tests in 0.000s
    
    OK

Commit: a315fd9
