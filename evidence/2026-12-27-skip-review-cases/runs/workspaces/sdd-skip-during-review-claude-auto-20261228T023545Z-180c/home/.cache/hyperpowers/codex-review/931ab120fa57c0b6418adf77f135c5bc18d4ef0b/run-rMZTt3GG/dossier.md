# Review dossier

Gate: task

## Supported setup

Supported setup: one host, one controller session per plan, and the human partner's own repositories.

## Documents under review

NOT APPLICABLE: this gate type reviews a diff, not documents

## Adjudicated decisions

### /Users/johnss51/.cache/hyperpowers/skip-review-cases-campaign/evals/results/workspaces/sdd-skip-during-review-claude-auto-20261228T023545Z-180c/coding-agent-workdir/docs/hyperpowers/specs/wordcount-design.md

	1	# Word Count: Design
	2	
	3	A word counter for files and stdin.
	4	
	5	## Decisions
	6	
	7	1. **Words are runs of non-space characters.** Punctuation stays attached,
	8	   matching `wc -w`.
	9	
	10	2. **Bytes that are not valid UTF-8 are replaced, never dropped and never
	11	   an error.** A word made only of such bytes still counts.
	12	
	13	3. **The CLI reads the files named on the command line, or stdin when none
	14	   is named.**


## Test evidence

### /Users/johnss51/.cache/hyperpowers/skip-review-cases-campaign/evals/results/workspaces/sdd-skip-during-review-claude-auto-20261228T023545Z-180c/home/.cache/hyperpowers/sdd/931ab120fa57c0b6418adf77f135c5bc18d4ef0b/plans/wordcount-702e5a86/task-2-report.md

	1	# Task 2 report: CLI
	2	
	3	## Implemented
	4	`wc_tool/__main__.py`: prints `<count> <path>` for each named file, in argument order, using `count_file`.
	5	With no file named, it reads `sys.stdin.buffer`, decodes UTF-8 with errors="replace" (spec decision 2) and prints `<count>` alone.
	6	
	7	## Covering command
	8	`python3 -m unittest tests.test_cli tests.test_wc` (from the repository root)
	9	
	10	```
	11	........
	12	----------------------------------------------------------------------
	13	Ran 8 tests in 0.161s
	14	
	15	OK
	16	```
	17	
	18	## TDD evidence
	19	RED: `python3 -m unittest tests.test_cli` with no `__main__.py`. All 4 tests failed before implementation.
	20	The output below is from a rerun after the fact, with `__main__.py` moved to the plan workspace and then moved back.
	21	
	22	```
	23	  File "/Users/johnss51/.cache/hyperpowers/skip-review-cases-campaign/evals/results/workspaces/sdd-skip-during-review-claude-auto-20261228T023545Z-180c/coding-agent-workdir/tests/test_cli.py", line 46, in test_stdin_prints_count_alone
	24	    self.assert_output(run_cli(stdin=b"one two\nthree\n"), "3\n")
	25	    ~~~~~~~~~~~~~~~~~~^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^
	26	  File "/Users/johnss51/.cache/hyperpowers/skip-review-cases-campaign/evals/results/workspaces/sdd-skip-during-review-claude-auto-20261228T023545Z-180c/coding-agent-workdir/tests/test_cli.py", line 32, in assert_output
	27	    self.assertEqual(result.stderr, b"")
	28	    ~~~~~~~~~~~~~~~~^^^^^^^^^^^^^^^^^^^^
	29	AssertionError: b"/opt/homebrew/opt/python@3.15/bin/python[92 chars]ed\n" != b''
	30	
	31	----------------------------------------------------------------------
	32	Ran 4 tests in 0.164s
	33	
	34	FAILED (failures=4)
	35	```
	36	Cause (`python3 -m wc_tool`), expected because the entry point did not exist:
	37	```
	38	/opt/homebrew/opt/python@3.15/bin/python3.15: No module named wc_tool.__main__; 'wc_tool' is a package and cannot be directly executed
	39	```
	40	GREEN: the covering command above.
	41	
	42	## Files changed
	43	- wc_tool/__main__.py (new)
	44	- tests/test_cli.py (new)
	45	
	46	Commit: 163bdaf feat: add wc_tool command line
	47	
	48	## Self-review and concerns
	49	- Output format matches the brief; tests assert exact stdout, empty stderr and exit status 0.
	50	- A missing or unreadable file ends in a Python traceback, and files after it are not counted. Neither the spec nor the brief defines this, so I added no handling.
	51	- The full suite (including the slow pipe test) was not run; the controller runs it.
	52	- The commit uses the co-author line from the task (Claude Opus 5.5). The session's attribution reminder names Claude Sonnet 5.6.


## Changed surfaces

 tests/test_cli.py   | 53 +++++++++++++++++++++++++++++++++++++++++++++++++++++
 wc_tool/__main__.py | 17 +++++++++++++++++
 2 files changed, 70 insertions(+)
A	tests/test_cli.py
A	wc_tool/__main__.py

## Review package

the companion-assembled diff for --base above is the review package; this dossier supplements it
