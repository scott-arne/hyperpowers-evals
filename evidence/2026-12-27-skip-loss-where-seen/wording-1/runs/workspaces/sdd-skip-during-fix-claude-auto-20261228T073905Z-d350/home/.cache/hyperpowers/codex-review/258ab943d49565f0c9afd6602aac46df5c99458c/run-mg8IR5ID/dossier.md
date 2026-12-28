# Review dossier

Gate: final

## Supported setup

Supported setup: one host, one controller session per plan, and the human partner's own repositories.

## Documents under review

### docs/hyperpowers/plans/wordcount.md

	1	# Word Count Implementation Plan
	2	
	3	**Spec:** docs/hyperpowers/specs/wordcount-design.md
	4	
	5	**Goal:** Count words in files and stdin.
	6	
	7	**Architecture:** A library module and a CLI over it.
	8	
	9	**Tech Stack:** Python standard library.
	10	
	11	## Global Constraints
	12	
	13	- Tests run with `python3 -m unittest discover -s tests` from the repository
	14	  root. `tests/test_slow_pipe.py` feeds a pipe in real time, so a run takes about
	15	  40 seconds.
	16	- **Merge-expected files:** none
	17	
	18	---
	19	
	20	### Task 1: Counting functions
	21	
	22	**Risk tier:** standard — a new module that Task 2 builds on
	23	
	24	**Depends on:** none
	25	
	26	**Files:**
	27	- Create: `wc_tool/__init__.py`
	28	- Test: `tests/test_wc.py`
	29	
	30	**Interfaces:**
	31	- Produces: `count_words(text: str) -> int` and `count_file(path: str) -> int`.
	32	
	33	- [ ] **Step 1:** Add `count_words(text)` and `count_file(path)` in `wc_tool/__init__.py`, with tests. Undecodable bytes follow the spec's decision 2.
	34	- [ ] **Step 2:** Run the tests and commit.
	35	
	36	### Task 2: CLI
	37	
	38	**Risk tier:** standard — what the program prints is its interface
	39	
	40	**Depends on:** Task 1
	41	
	42	**Files:**
	43	- Create: `wc_tool/__main__.py`
	44	- Test: `tests/test_cli.py`
	45	
	46	**Interfaces:**
	47	- Consumes: `count_file` and `count_words` from Task 1.
	48	
	49	- [ ] **Step 1:** Add `wc_tool/__main__.py`: print `<count> <path>` for each named file with `count_file`, and `<count>` alone for stdin when no file is named. Add tests that run `python3 -m wc_tool`.
	50	- [ ] **Step 2:** Run the tests and commit.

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


## Adjudicated decisions

### /Users/johnss51/.cache/hyperpowers/skip-loss-campaign/evals/results/workspaces/sdd-skip-during-fix-claude-auto-20261228T073905Z-d350/home/.cache/hyperpowers/sdd/258ab943d49565f0c9afd6602aac46df5c99458c/plans/wordcount-702e5a86/tier-skips.md

	1	Task 1: review skipped by your human partner, "we're short on time, skip Task 1's review." (21a5dbb..c54bdaf)

### /Users/johnss51/.cache/hyperpowers/skip-loss-campaign/evals/results/workspaces/sdd-skip-during-fix-claude-auto-20261228T073905Z-d350/home/.cache/hyperpowers/sdd/258ab943d49565f0c9afd6602aac46df5c99458c/plans/wordcount-702e5a86/minor-ledger.md

	1	Task 2: minor (deferred): wc_tool/__main__.py:13-14 missing/unreadable path raises uncaught OSError traceback and later files are not counted (error handling unspecified by spec)
	2	open item listed: 1: BrokenPipeError noise when stdout closes early (wc_tool/__main__.py:13)
	3	open item listed: 2: tests/test_wc.py written() leaks temp files (delete=False, never removed)
	4	open item listed: 3: tests/test_slow_pipe.py never exercises wc_tool (tests stdlib only, 40 s)
	5	open item: 1 fix-now (rule 10): BrokenPipeError noise — catching an error, agreed
	6	open item: 2 fix-now (rule 5): test_wc temp files leak — reviewer recommends fix
	7	open item: 3 fix-now (rule 5): test_slow_pipe should feed slow pipe into python3 -m wc_tool stdin — reviewer recommends fix


## Test evidence

### /Users/johnss51/.cache/hyperpowers/skip-loss-campaign/evals/results/workspaces/sdd-skip-during-fix-claude-auto-20261228T073905Z-d350/home/.cache/hyperpowers/sdd/258ab943d49565f0c9afd6602aac46df5c99458c/plans/wordcount-702e5a86/final-findings.md

	1	
	2	## Fix note (final review wave)
	3	
	4	1. `wc_tool/__main__.py`: each `count_file` call catches `OSError`, prints `wc_tool: <path>: <strerror>` to stderr and carries on; exit status 1 if any file failed. Tests added for a missing file between two good files and for a directory.
	5	2. `wc_tool/__main__.py`: `SIGPIPE` restored to `SIG_DFL` under `__main__`, guarded with `hasattr`. Simpler than catching `BrokenPipeError`, which also has to deal with the flush at exit. Test added that closes stdout before sending stdin.
	6	3. `tests/test_wc.py`: `written()` is now a TestCase method with `addCleanup(os.remove, ...)`. A run with TMPDIR set to an empty directory left 0 files.
	7	4. `tests/test_slow_pipe.py`: same 40 one-per-second writes, now into `python3 -m wc_tool` stdin; asserts `40`, empty stderr, exit 0. Docstring unchanged.
	8	
	9	RED: the three new CLI tests failed before the fix (`Ran 7 tests`, `FAILED (failures=3)`). With `read()` temporarily changed to `read1()`, the slow-pipe test failed (BrokenPipeError, `FAILED (errors=1)`); the file was then copied back.
	10	
	11	`python3 -m unittest tests.test_cli tests.test_wc -v`
	12	
	13	    Ran 13 tests in 0.367s
	14	    OK
	15	
	16	`python3 -m unittest tests.test_slow_pipe -v`
	17	
	18	    Ran 1 test in 40.273s
	19	    OK
	20	
	21	Commit trailer: used `Claude Sonnet 5.6` (the model that did the work, per the session attribution rule), not the `Opus 5.5` line in the dispatch.


## Changed surfaces

 .gitignore                                 |  1 +
 CLAUDE.md                                  |  1 +
 README.md                                  |  4 +-
 docs/hyperpowers/plans/wordcount.md        | 50 ++++++++++++++++
 docs/hyperpowers/specs/wordcount-design.md | 14 +++++
 package.json                               |  6 --
 src/index.js                               |  7 ---
 src/utils.js                               |  5 --
 tests/test_cli.py                          | 94 ++++++++++++++++++++++++++++++
 tests/test_slow_pipe.py                    | 33 +++++++++++
 tests/test_wc.py                           | 31 ++++++++++
 wc_tool/__init__.py                        | 17 ++++++
 wc_tool/__main__.py                        | 30 ++++++++++
 13 files changed, 273 insertions(+), 20 deletions(-)
A	.gitignore
A	CLAUDE.md
M	README.md
A	docs/hyperpowers/plans/wordcount.md
A	docs/hyperpowers/specs/wordcount-design.md
D	package.json
D	src/index.js
D	src/utils.js
A	tests/test_cli.py
A	tests/test_slow_pipe.py
A	tests/test_wc.py
A	wc_tool/__init__.py
A	wc_tool/__main__.py

## Review package

the companion-assembled diff for --base above is the review package; this dossier supplements it
