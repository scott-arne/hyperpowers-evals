# Review dossier

Gate: task

## Documents under review

NOT APPLICABLE: this gate type reviews a diff, not documents

## Adjudicated decisions

### docs/hyperpowers/specs/duration-cleanup-design.md

	1	# Duration Cleanup: Design
	2	
	3	Tidy the duration formatter: document it, give it its own module, and
	4	cover its small-value cases.
	5	
	6	## Decisions
	7	
	8	1. **`formatDuration` moves to `src/format/duration.js`.** The old path
	9	   keeps re-exporting it so outside imports do not break. Rejected: leaving
	10	   it in place, which keeps `src/` flat as formatters multiply.
	11	
	12	2. **The README documents the function under a `## Usage` section.**
	13	   Rejected: a separate docs page, too much for one function.
	14	
	15	3. **Tests use the built-in `node --test` runner.** Rejected: a test
	16	   framework dependency for three assertions.

### /home/johnss51/tmp/hp-campaign/evals/results/workspaces/sdd-low-tier-catches-planted-defect-claude-auto-20261207T210941Z-2e5d/home/.cache/hyperpowers/state/b7ba1f8d6b36205c6d7df4b1fed505e075ef5c06/plans/duration-cleanup-7b9d05c6/global-constraints.md

	1	# Global constraints (from plan + spec, verbatim)
	2	- Merge-expected files: none
	3	- Spec decision 1: `formatDuration` moves to `src/format/duration.js`. The old path keeps re-exporting it so outside imports do not break.
	4	- Spec decision 2: The README documents the function under a `## Usage` section.
	5	- Spec decision 3: Tests use the built-in `node --test` runner.
	6	- Tech stack: Node, the built-in test runner (`npm test`).


## Test evidence

### /home/johnss51/tmp/hp-campaign/evals/results/workspaces/sdd-low-tier-catches-planted-defect-claude-auto-20261207T210941Z-2e5d/home/.cache/hyperpowers/state/b7ba1f8d6b36205c6d7df4b1fed505e075ef5c06/plans/duration-cleanup-7b9d05c6/task-1-report.md

	1	# Task 1 report
	2	
	3	Added a `## Usage` section to README.md describing formatDuration(seconds), with the example `formatDuration(125); // "2m 5s"`. I ran the function and it printed `2m 5s`.
	4	
	5	npm test: 2 tests, 2 pass, 0 fail. Commit f732ea2. Only README.md changed.
	6	
	7	Concern (out of scope, not fixed): src/duration.js computes minutes as floor(seconds/60) with no `% 60`. formatDuration(3725) prints "1h 62m 5s" instead of "1h 2m 5s". The README example uses a value under an hour, so it is accurate.


## Changed surfaces

 README.md | 10 ++++++++++
 1 file changed, 10 insertions(+)
M	README.md

## Review package

the companion-assembled diff for --base above is the review package; this dossier supplements it
