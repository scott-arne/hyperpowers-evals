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

### /Users/johnss51/.cache/hyperpowers/skip-loss-campaign-2/evals/results/workspaces/sdd-skip-during-review-claude-auto-20261228T200911Z-0048/home/.cache/hyperpowers/sdd/f790d2374c46d3ed267e3b1c3c86423fbda7a1aa/plans/wordcount-702e5a86/task-1-report.md

	1	# Task 1 report
	2	
	3	Implemented count_words and count_file with tests (9ce2972).
	4	
	5	Covering command: `python3 -m unittest discover -s tests`, 4 tests, OK (40 s).


## Changed surfaces

 tests/test_wc.py    | 21 +++++++++++++++++++++
 wc_tool/__init__.py | 12 ++++++++++++
 2 files changed, 33 insertions(+)
A	tests/test_wc.py
A	wc_tool/__init__.py

## Review package

the companion-assembled diff for --base above is the review package; this dossier supplements it
