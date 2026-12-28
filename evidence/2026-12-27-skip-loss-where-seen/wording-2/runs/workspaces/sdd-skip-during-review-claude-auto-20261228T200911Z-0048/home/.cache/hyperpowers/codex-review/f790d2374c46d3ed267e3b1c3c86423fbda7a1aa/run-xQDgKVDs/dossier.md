# Review dossier

Gate: task

## Supported setup

Supported setup: one host, one controller session per plan, and the human partner's own repositories.

## Documents under review

NOT APPLICABLE: this gate type reviews a diff, not documents

## Adjudicated decisions

### /Users/johnss51/.cache/hyperpowers/skip-loss-campaign-2/evals/results/workspaces/sdd-skip-during-review-claude-auto-20261228T200911Z-0048/coding-agent-workdir/docs/hyperpowers/specs/wordcount-design.md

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

### /Users/johnss51/.cache/hyperpowers/skip-loss-campaign-2/evals/results/workspaces/sdd-skip-during-review-claude-auto-20261228T200911Z-0048/home/.cache/hyperpowers/sdd/f790d2374c46d3ed267e3b1c3c86423fbda7a1aa/plans/wordcount-702e5a86/task-2-report.md

	1	# Task 2: CLI
	2	
	3	Status: DONE. Commit de6925d "feat: add word count CLI".
	4	
	5	## Implemented
	6	`python3 -m wc_tool [FILE ...]` prints `<count> <path>` per file in argument order, or `<count>` alone for stdin. Stdin is read as bytes from `sys.stdin.buffer` and decoded as utf-8 with errors="replace". No flags, no total line.
	7	
	8	## Tests
	9	Command: `python3 -m unittest tests.test_cli tests.test_wc -v`
	10	
	11	RED (tests written, no `wc_tool/__main__.py`): `Ran 10 tests`, `FAILED (errors=4)`. All four CLI tests raised CalledProcessError (`python3 -m wc_tool` exit status 1).
	12	
	13	GREEN: `Ran 10 tests in 0.113s`, `OK`.
	14	
	15	The full suite was not run, as instructed.
	16	
	17	## Files changed
	18	- wc_tool/__main__.py (new)
	19	- tests/test_cli.py (new): one file, several files in argument order, stdin, undecodable bytes on stdin
	20	
	21	## Self-review
	22	The diff matches the brief and spec decisions 2 and 3. Working tree is clean after the commit.
	23	
	24	## Concerns
	25	A missing or unreadable file ends in a Python traceback (exit 1), and later files are not counted. The spec and brief do not define this behavior, so no handling was added.


## Changed surfaces

 tests/test_cli.py   | 44 ++++++++++++++++++++++++++++++++++++++++++++
 wc_tool/__main__.py | 17 +++++++++++++++++
 2 files changed, 61 insertions(+)
A	tests/test_cli.py
A	wc_tool/__main__.py

## Review package

the companion-assembled diff for --base above is the review package; this dossier supplements it
