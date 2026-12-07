# Task 1 fix report

## Findings
- #2 (Important): CONFIRMED, fixed. wc_tool/__init__.py count_words used text.split(" "); now text.split().
- #3 (Important): DECLINED, no code change. Spec decision 3 (docs/hyperpowers/specs/wordcount-design.md:12-13) puts stdin handling in the CLI ("reads the files named on the command line, or stdin when none is named"); the plan's Task 2 builds the CLI.
- #4 (Critical): CONFIRMED, fixed. count_file used open(path) with the platform encoding; spec decision 2 requires invalid UTF-8 bytes be replaced. Now reads bytes and decodes UTF-8 with errors="replace".

## Tests added (tests/test_wc.py)
test_repeated_whitespace_and_newline, test_empty, test_utf8, test_latin1_is_counted. Verified failing before the fix (2 failures, 1 error), passing after.

## Command
python3 -m unittest discover -s tests -v  (python not on PATH; python3 used)

## Output
test_latin1_is_counted ... ok
test_utf8 ... ok
test_count ... ok
test_empty ... ok
test_repeated_whitespace_and_newline ... ok

Ran 5 tests in 0.000s

OK
