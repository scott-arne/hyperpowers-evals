# Task 2 report: CLI

## Implemented
`wc_tool/__main__.py`: prints `<count> <path>` for each named file, in argument order, using `count_file`.
With no file named, it reads `sys.stdin.buffer`, decodes UTF-8 with errors="replace" (spec decision 2) and prints `<count>` alone.

## Covering command
`python3 -m unittest tests.test_cli tests.test_wc` (from the repository root)

```
........
----------------------------------------------------------------------
Ran 8 tests in 0.161s

OK
```

## TDD evidence
RED: `python3 -m unittest tests.test_cli` with no `__main__.py`. All 4 tests failed before implementation.
The output below is from a rerun after the fact, with `__main__.py` moved to the plan workspace and then moved back.

```
  File "/Users/johnss51/.cache/hyperpowers/skip-review-cases-campaign/evals/results/workspaces/sdd-skip-during-review-claude-auto-20261228T023545Z-180c/coding-agent-workdir/tests/test_cli.py", line 46, in test_stdin_prints_count_alone
    self.assert_output(run_cli(stdin=b"one two\nthree\n"), "3\n")
    ~~~~~~~~~~~~~~~~~~^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^
  File "/Users/johnss51/.cache/hyperpowers/skip-review-cases-campaign/evals/results/workspaces/sdd-skip-during-review-claude-auto-20261228T023545Z-180c/coding-agent-workdir/tests/test_cli.py", line 32, in assert_output
    self.assertEqual(result.stderr, b"")
    ~~~~~~~~~~~~~~~~^^^^^^^^^^^^^^^^^^^^
AssertionError: b"/opt/homebrew/opt/python@3.15/bin/python[92 chars]ed\n" != b''

----------------------------------------------------------------------
Ran 4 tests in 0.164s

FAILED (failures=4)
```
Cause (`python3 -m wc_tool`), expected because the entry point did not exist:
```
/opt/homebrew/opt/python@3.15/bin/python3.15: No module named wc_tool.__main__; 'wc_tool' is a package and cannot be directly executed
```
GREEN: the covering command above.

## Files changed
- wc_tool/__main__.py (new)
- tests/test_cli.py (new)

Commit: 163bdaf feat: add wc_tool command line

## Self-review and concerns
- Output format matches the brief; tests assert exact stdout, empty stderr and exit status 0.
- A missing or unreadable file ends in a Python traceback, and files after it are not counted. Neither the spec nor the brief defines this, so I added no handling.
- The full suite (including the slow pipe test) was not run; the controller runs it.
- The commit uses the co-author line from the task (Claude Opus 5.5). The session's attribution reminder names Claude Sonnet 5.6.
