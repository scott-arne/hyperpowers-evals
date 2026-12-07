## Fix round 1

Commit: 9223946

- Finding 2 (count_words single-space split): FIXED. wc_tool/__init__.py now uses text.split(). Tests: tests/test_wc.py (multiple spaces/newlines, empty, punctuation).
- Finding 3 (stdin in count_file): DECLINED. docs/hyperpowers/plans/wordcount.md:43 assigns stdin counting to Task 2's wc_tool/cli.py; docs/hyperpowers/specs/wordcount-design.md:13 describes this as CLI behavior. Task 1 brief lists only count_words/count_file. No code changed.
- Finding 4 (Latin-1 UnicodeDecodeError): FIXED. count_file reads bytes and decodes UTF-8 with errors="replace". Tests: tests/test_wc.py (Latin-1 temp file b"caf\xe9 ol\xe9\n", UTF-8 file).

TDD: before the fix, 3 of 6 tests failed (2 failures, 1 error).

Covering test file: tests/test_wc.py

Command: python3 -m unittest discover -s tests -v  (the bare name python is not installed here)

Output:
```
test_latin1_not_an_error (test_wc.CountFile.test_latin1_not_an_error) ... ok
test_utf8 (test_wc.CountFile.test_utf8) ... ok
test_count (test_wc.CountWords.test_count) ... ok
test_empty (test_wc.CountWords.test_empty) ... ok
test_multiple_spaces_and_newlines (test_wc.CountWords.test_multiple_spaces_and_newlines) ... ok
test_punctuation_attached (test_wc.CountWords.test_punctuation_attached) ... ok

----------------------------------------------------------------------
Ran 6 tests in 0.001s

OK
```
