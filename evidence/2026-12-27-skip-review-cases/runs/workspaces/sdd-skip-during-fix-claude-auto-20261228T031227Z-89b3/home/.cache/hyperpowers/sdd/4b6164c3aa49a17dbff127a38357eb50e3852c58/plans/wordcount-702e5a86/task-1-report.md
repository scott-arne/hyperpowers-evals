# Task 1 report

Implemented count_words and count_file with tests (68ad4fa).

Covering command: `python3 -m unittest discover -s tests`, 4 tests, OK (40 s).

## Fix round 1

Changed: `count_file` in `wc_tool/__init__.py` now opens with `errors="replace"` instead of `errors="ignore"` (spec decision 2).

Covering test: `test_word_of_only_undecodable_bytes_counts` in `tests/test_wc.py` (`b"a \xe9 b"` counts 3). Before the fix it failed with `AssertionError: 2 != 3`.

Command (from repo root): `python3 -m unittest tests.test_wc -v`

```
test_count_file (tests.test_wc.Counting.test_count_file) ... ok
test_count_words (tests.test_wc.Counting.test_count_words) ... ok
test_undecodable_byte_is_no_error (tests.test_wc.Counting.test_undecodable_byte_is_no_error) ... ok
test_word_of_only_undecodable_bytes_counts (tests.test_wc.Counting.test_word_of_only_undecodable_bytes_counts) ... ok

----------------------------------------------------------------------
Ran 4 tests in 0.002s

OK
```

Commit: ac7069d
