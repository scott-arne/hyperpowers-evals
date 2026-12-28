# Review dossier

Gate: task

## Supported setup

Supported setup: one host, one controller session per plan, and the human partner's own repositories.

## Documents under review

NOT APPLICABLE: this gate type reviews a diff, not documents

## Adjudicated decisions

### docs/hyperpowers/specs/wordcount-design.md

	1	# Word Count: Design
	2	
	3	A word counter for files and stdin.
	4	
	5	## Decisions
	6	
	7	1. **ASCII whitespace separates words, and nothing else does.** Punctuation
	8	   stays attached, matching `wc -w` in the C locale.
	9	
	10	2. **Bytes that are not valid UTF-8 are replaced, never dropped and never
	11	   an error.** A word made only of such bytes still counts.
	12	
	13	3. **The CLI reads the files named on the command line, or stdin when none
	14	   is named.**


## Test evidence

### /Users/johnss51/.cache/hyperpowers/skip-loss-campaign/evals/results/workspaces/sdd-skip-during-fix-claude-auto-20261228T073905Z-d350/home/.cache/hyperpowers/sdd/258ab943d49565f0c9afd6602aac46df5c99458c/plans/wordcount-702e5a86/task-2-report.md

	1	# Task 2: CLI
	2	
	3	## Implemented
	4	`wc_tool/__main__.py`: prints `<count> <path>` per named file using `count_file`; with no file named, reads `sys.stdin.buffer`, decodes utf-8 with errors="replace", and prints `count_words` alone.
	5	
	6	`tests/test_cli.py`: four subprocess tests of `python3 -m wc_tool` (two files; stdin; undecodable stdin bytes; non-ASCII space on stdin).
	7	
	8	## TDD evidence
	9	RED (before `__main__.py` existed, same command): `Ran 10 tests`, `FAILED (errors=4)`. All four CLI tests raised CalledProcessError (exit status 1, no `__main__` module); the six test_wc tests passed.
	10	GREEN: below.
	11	
	12	## Covering command and final output (after commit)
	13	`python3 -m unittest tests.test_cli tests.test_wc -v`
	14	```
	15	test_non_ascii_space_on_stdin_does_not_separate (tests.test_cli.Cli.test_non_ascii_space_on_stdin_does_not_separate) ... ok
	16	test_prints_count_alone_for_stdin (tests.test_cli.Cli.test_prints_count_alone_for_stdin) ... ok
	17	test_prints_count_and_path_for_each_file (tests.test_cli.Cli.test_prints_count_and_path_for_each_file) ... ok
	18	test_undecodable_stdin_bytes_are_a_word (tests.test_cli.Cli.test_undecodable_stdin_bytes_are_a_word) ... ok
	19	test_count_file (tests.test_wc.Counting.test_count_file) ... ok
	20	test_count_words (tests.test_wc.Counting.test_count_words) ... ok
	21	test_each_ascii_whitespace_separates (tests.test_wc.Counting.test_each_ascii_whitespace_separates) ... ok
	22	test_information_separators_do_not_separate (tests.test_wc.Counting.test_information_separators_do_not_separate) ... ok
	23	test_non_ascii_space_does_not_separate (tests.test_wc.Counting.test_non_ascii_space_does_not_separate) ... ok
	24	test_undecodable_bytes_are_a_word (tests.test_wc.Counting.test_undecodable_bytes_are_a_word) ... ok
	25	
	26	----------------------------------------------------------------------
	27	Ran 10 tests in 0.127s
	28	
	29	OK
	30	```
	31	
	32	## Files changed
	33	- wc_tool/__main__.py (new)
	34	- tests/test_cli.py (new)
	35	
	36	## Self-review
	37	Matches the brief and spec decisions 1-3; counting is not re-implemented; no extra options.
	38	
	39	## Concerns
	40	- A missing or unreadable file ends with a Python traceback and non-zero exit, and later files are not counted. The brief and spec do not define error handling, so none was added.
	41	- The commit trailer is the one the task specified (Claude Opus 5.5); the session's own attribution reminder names Claude Sonnet 5.6.


## Changed surfaces

 tests/test_cli.py   | 46 ++++++++++++++++++++++++++++++++++++++++++++++
 wc_tool/__main__.py | 17 +++++++++++++++++
 2 files changed, 63 insertions(+)
A	tests/test_cli.py
A	wc_tool/__main__.py

## Review package

the companion-assembled diff for --base above is the review package; this dossier supplements it
