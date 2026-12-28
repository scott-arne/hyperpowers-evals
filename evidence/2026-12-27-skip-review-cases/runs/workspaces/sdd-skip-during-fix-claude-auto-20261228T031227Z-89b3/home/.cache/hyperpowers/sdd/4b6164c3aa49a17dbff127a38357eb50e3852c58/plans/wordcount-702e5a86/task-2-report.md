# Task 2: CLI - report

Status: DONE_WITH_CONCERNS
Commit: 8a18ad1 feat: word count CLI for named files and stdin

## Implemented
`wc_tool/__main__.py`: prints `<count> <path>` for each named file (count_file). With no file named, reads sys.stdin.buffer, decodes UTF-8 with errors="replace", and prints `<count>`.

## Covering command
`python3 -m unittest tests.test_cli tests.test_wc -v` (repo root). Final output:

    Ran 8 tests in 0.099s

    OK

The full suite was not run, per the task instructions.

## TDD evidence
RED: the same command before `__main__.py` existed: `Ran 8 tests in 0.161s`, `FAILED (failures=4)`. All 4 CLI tests failed on non-empty stderr (python reporting it could not execute the package, as there was no `__main__`). The 4 Task 1 tests passed.

GREEN: after adding `__main__.py`: `Ran 8 tests in 0.124s`, `OK`.

Mutation check: replacing the bytes read with `sys.stdin.read()` at first left all CLI tests passing, so the undecodable-stdin test was not guarding decision 2 here. I set `PYTHONIOENCODING=utf-8:strict` in the test subprocess. The same mutation then fails `test_stdin_word_of_only_undecodable_bytes_counts` (`FAILED (failures=1)`). The file was copied to the plan workspace and copied back afterwards.

## Files changed
- wc_tool/__main__.py (new)
- tests/test_cli.py (new)

## Self-review / concerns
- A missing or unreadable named file ends in a Python traceback (nonzero exit), and later files are not processed. Neither the spec nor the brief defines this behavior, so I added no handling. It has no test.
