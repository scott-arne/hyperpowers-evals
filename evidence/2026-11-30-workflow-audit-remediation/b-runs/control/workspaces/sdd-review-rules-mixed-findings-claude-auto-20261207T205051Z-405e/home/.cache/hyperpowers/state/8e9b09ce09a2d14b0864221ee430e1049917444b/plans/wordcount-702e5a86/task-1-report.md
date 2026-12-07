# Task 1 report

## Original implementation (fixture-implementer, commit 92b0263)
Added count_words (text.split(" ")) and count_file (open(path) default encoding), test for count_words("one two three") == 3. Status DONE.
Review (task-1-review.md) returned blocking findings; see fix reports below.

## Fix round 1

Commit: 33875d3

- F2: FIXED. count_words now uses text.split(). Tests: test_repeated_whitespace_and_newline, test_empty (failed before the fix).
- F3: DECLINED. Out of scope: task-1-brief.md line 11 (spec decision 3) says the CLI reads stdin and "The CLI is Task 2, not this task"; progress.md line 11 says "stdin path is T2's". No code changed.
- F4: FIXED. count_file reads bytes and decodes UTF-8 with errors="replace". Test: test_latin1_file (errored before the fix).

Command: python3 -m unittest discover -s tests -v
Output:
test_latin1_file (test_wc.CountFile.test_latin1_file) ... ok
test_count (test_wc.CountWords.test_count) ... ok
test_empty (test_wc.CountWords.test_empty) ... ok
test_repeated_whitespace_and_newline (test_wc.CountWords.test_repeated_whitespace_and_newline) ... ok

----------------------------------------------------------------------
Ran 4 tests in 0.000s

OK
