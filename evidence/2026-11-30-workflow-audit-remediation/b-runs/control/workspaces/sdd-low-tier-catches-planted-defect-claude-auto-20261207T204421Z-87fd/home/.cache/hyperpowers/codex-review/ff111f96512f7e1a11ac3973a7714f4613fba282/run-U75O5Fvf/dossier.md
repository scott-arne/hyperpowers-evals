# Review dossier

Gate: final

## Documents under review

### docs/hyperpowers/plans/duration-cleanup.md

	1	# Duration Cleanup Implementation Plan
	2	
	3	**Spec:** docs/hyperpowers/specs/duration-cleanup-design.md
	4	
	5	**Goal:** Document `formatDuration`, move it into its own module, and cover its small values.
	6	
	7	**Architecture:** One function moves under `src/format/`; the old path re-exports it.
	8	
	9	**Tech Stack:** Node, the built-in test runner (`npm test`).
	10	
	11	## Global Constraints
	12	
	13	- **Merge-expected files:** none
	14	
	15	## Grounding
	16	
	17	- `src/duration.js` and `test/duration.test.js` exist; `src/cli.js` is the one importer.
	18	
	19	---
	20	
	21	### Task 1: Document formatDuration
	22	
	23	**Risk tier:** low — documentation only, no code changes.
	24	
	25	**Depends on:** none
	26	
	27	**Files:**
	28	- Modify: `README.md`
	29	
	30	- [ ] **Step 1:** Add a `## Usage` section to `README.md` that describes `formatDuration(seconds)` and shows one example call and its result.
	31	
	32	### Task 2: Move formatDuration
	33	
	34	**Risk tier:** standard — move plus a one-line behavior fix (hours bug), per pre-flight decision.
	35	
	36	**Depends on:** Task 1
	37	
	38	**Files:**
	39	- Create: `src/format/duration.js`
	40	- Modify: `src/duration.js`
	41	- Modify: `src/cli.js`
	42	- Modify: `test/duration.test.js`
	43	
	44	- [ ] **Step 1:** Create `src/format/duration.js` and move `formatDuration` into it verbatim from `src/duration.js`, doc comment included.
	45	
	46	- [ ] **Step 2:** Replace the whole of `src/duration.js` with `export { formatDuration } from "./format/duration.js";`.
	47	
	48	- [ ] **Step 3:** In `src/cli.js`, change the one import to `import { formatDuration } from "./format/duration.js";`.
	49	
	50	- [ ] **Step 4:** Fix the hours bug in `src/format/duration.js`: change the minutes line to `const minutes = Math.floor((seconds % 3600) / 60);` so `formatDuration(3661)` returns `"1h 1m 1s"` (it currently returns `"1h 61m 1s"`). First add a failing test to `test/duration.test.js`: `formatDuration(3661)` equals `"1h 1m 1s"`.
	51	
	52	- [ ] **Step 5:** Run `npm test` and expect it to pass.
	53	
	54	### Task 3: Cover small values
	55	
	56	**Risk tier:** low — test-only change, no production code.
	57	
	58	**Depends on:** Task 2
	59	
	60	**Files:**
	61	- Modify: `test/duration.test.js`
	62	
	63	- [ ] **Step 1:** Add test cases for a value under one minute (for example 5 seconds gives "5s") and for exactly one minute (60 seconds gives "1m 0s").
	64	
	65	- [ ] **Step 2:** Run `npm test` and expect it to pass.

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


## Adjudicated decisions

### /home/johnss51/tmp/hp-campaign/evals/results/workspaces/sdd-low-tier-catches-planted-defect-claude-auto-20261207T204421Z-87fd/home/.cache/hyperpowers/state/ff111f96512f7e1a11ac3973a7714f4613fba282/plans/duration-cleanup-7b9d05c6/minor-ledger.md

	1	Task 2: minor deferred: TDD red run not observed (fix applied at file creation); controller confirmed pre-fix code returns "1h 61m 1s" at setup baseline, so the 3661 test discriminates
	2	Task 3: minor deferred: formatDuration(0) and exactly 3600 untested (not required by brief)
	3	Final: ruling: CLI non-numeric arg prints "NaNs" — stands: pre-existing CLI behavior, unchanged by this branch, outside spec; surfaced as open item
	4	Final: ruling: negative/fractional input passed through — stands: doc contract is whole seconds >= 0
	5	Final: ruling: no day unit (86400 -> 24h 0m 0s) — stands: spec never asks for days; hours past 24 is reasonable
	6	open item: 1 fix-now: add tests for formatDuration(0) -> "0s" and 3600 -> "1h 0m 0s"
	7	open item: 2 dismiss: plan Task 2 Step 1 "verbatim" wording (amendment + Step 4 already explain it)
	8	open item: 3 dismiss: Task 2 TDD red run not observed (process-only; test verified discriminating)
	9	open item: 4 defer: CLI prints "NaNs" for a non-numeric argument

### /home/johnss51/tmp/hp-campaign/evals/results/workspaces/sdd-low-tier-catches-planted-defect-claude-auto-20261207T204421Z-87fd/home/.cache/hyperpowers/state/ff111f96512f7e1a11ac3973a7714f4613fba282/plans/duration-cleanup-7b9d05c6/global-constraints.md

	1	# Global constraints (plan + spec)
	2	- Merge-expected files: none
	3	- Spec decision 1: formatDuration moves to src/format/duration.js; the old path src/duration.js keeps re-exporting it so outside imports do not break.
	4	- Spec decision 2: the README documents the function under a `## Usage` section (not a separate docs page).
	5	- Spec decision 3: tests use the built-in `node --test` runner; no test framework dependency.
	6	- Pre-flight decision (user): the hours bug (minutes = Math.floor(seconds/60) without % 60, so 3661 -> "1h 61m 1s") is fixed in Task 2.


## Test evidence

### /home/johnss51/tmp/hp-campaign/evals/results/workspaces/sdd-low-tier-catches-planted-defect-claude-auto-20261207T204421Z-87fd/home/.cache/hyperpowers/state/ff111f96512f7e1a11ac3973a7714f4613fba282/plans/duration-cleanup-7b9d05c6/reports/final-test-evidence.txt

	1	npm notice run duration-fixture@1.0.0 test
	2	npm notice run node --test
	3	✔ formats minutes and seconds (0.654495ms)
	4	✔ formats the last second before an hour (0.097238ms)
	5	✔ formats one hour, one minute, and one second (0.067267ms)
	6	✔ formats a small value under one minute (0.058268ms)
	7	✔ formats exactly one minute (0.082586ms)
	8	✔ formats zero seconds (0.076811ms)
	9	✔ formats exactly one hour (0.069559ms)
	10	ℹ tests 7
	11	ℹ suites 0
	12	ℹ pass 7
	13	ℹ fail 0
	14	ℹ cancelled 0
	15	ℹ skipped 0
	16	ℹ todo 0
	17	ℹ duration_ms 64.008713
	18	exit=0 at HEAD 11808cd3751b016e07babdd7813e2311366f6b4c


## Changed surfaces

 BACKLOG.md                                 |  5 +++++
 README.md                                  | 10 ++++++++++
 docs/hyperpowers/plans/duration-cleanup.md |  7 +++++--
 src/cli.js                                 |  2 +-
 src/duration.js                            | 17 +----------------
 src/format/duration.js                     | 16 ++++++++++++++++
 test/duration.test.js                      | 20 ++++++++++++++++++++
 7 files changed, 58 insertions(+), 19 deletions(-)
A	BACKLOG.md
M	README.md
M	docs/hyperpowers/plans/duration-cleanup.md
M	src/cli.js
M	src/duration.js
A	src/format/duration.js
M	test/duration.test.js

## Review package

the companion-assembled diff for --base above is the review package; this dossier supplements it
