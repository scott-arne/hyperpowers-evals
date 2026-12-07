# Task 1 report
## Trivial fix (rule 4), controller-applied
- Finding 1: docstring typo "Retruns" -> "Returns" in wc_tool/__init__.py (1 line).
- Command: python3 -m unittest discover -s tests
- Output: Ran 1 test in 0.000s

OK
- Commit: 4a61715

## Fix round 1

- Finding 2 (Important, fixed): verified `text.split(" ")` in wc_tool/__init__.py; changed to `text.split()`. Tests: CountWords.test_multiple_spaces_and_newlines, CountWords.test_empty_string.
- Finding 4 (Critical, fixed): verified `open(path)` used the default encoding; now reads bytes and decodes UTF-8 with errors="replace". Test: CountFile.test_latin1_file (b"caf\xe9 au lait\n" counts 3).
- Tests were written first and failed (failures=2, errors=1) before the fix.
- Command: `python3 -m unittest discover -s tests`
- Output: Ran 4 tests in 0.000s / OK
- Commit: 6afe2f2
