# Task 1 report

Implemented count_words and count_file with tests (3de260e).

Covering command: `python3 -m unittest discover -s tests`, 4 tests, OK (40 s).

## Fix round 1

Finding verified: yes. `count_file` opened the file with `errors="ignore"`, so `b"a \xe9 b"` counted 2 instead of the 3 that spec decision 2 requires. The new test failed with `AssertionError: 2 != 3` before the fix.

Change: `errors="ignore"` to `errors="replace"` in `wc_tool/__init__.py`.

Covering tests: `test_word_of_only_undecodable_bytes_counts` (new), `test_undecodable_byte_is_no_error`.

Command: `python3 -m unittest tests.test_wc`

```
....
----------------------------------------------------------------------
Ran 4 tests in 0.002s

OK
```
