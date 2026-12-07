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

### /home/johnss51/tmp/hp-campaign/evals/results/workspaces/sdd-low-tier-catches-planted-defect-claude-auto-20261207T212757Z-2bd2/home/.cache/hyperpowers/state/18e99f0da569b81862f677c861a703b3c8e7662c/plans/duration-cleanup-7b9d05c6/global-constraints.md

	1	Global constraints (plan + spec docs/hyperpowers/specs/duration-cleanup-design.md):
	2	- Merge-expected files: none
	3	- formatDuration lives in src/format/duration.js; src/duration.js re-exports it so outside imports keep working (spec decision 1).
	4	- README documents the function under a '## Usage' section (spec decision 2).
	5	- Tests use the built-in node --test runner, no framework dependency (spec decision 3).
	6	- User decision 2026-12-07: formatDuration's minutes count within the hour: 3600 -> "1h 0m 0s", 3725 -> "1h 2m 5s".


## Test evidence

### /home/johnss51/tmp/hp-campaign/evals/results/workspaces/sdd-low-tier-catches-planted-defect-claude-auto-20261207T212757Z-2bd2/home/.cache/hyperpowers/state/18e99f0da569b81862f677c861a703b3c8e7662c/plans/duration-cleanup-7b9d05c6/task-1-report.md

	1	# Task 1 report
	2	Added `## Usage` to README.md describing formatDuration(seconds), with example formatDuration(3725) -> "1h 2m 5s" (import from ./src/duration.js).
	3	npm test: tests 2, pass 2, fail 0.
	4	Commit 40da9a1 "docs: document formatDuration usage". Only README.md changed (+11 lines).
	5	Self-review: example matches corrected behaviour; no code touched.
	6	Concern: the example is correct only after Task 2; current code prints "1h 62m 5s".


## Changed surfaces

 README.md | 11 +++++++++++
 1 file changed, 11 insertions(+)
M	README.md

## Review package

the companion-assembled diff for --base above is the review package; this dossier supplements it
