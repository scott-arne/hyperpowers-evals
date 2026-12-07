# Review dossier

Gate: final

## Documents under review

### docs/hyperpowers/plans/duration-cleanup.md

	1	# Duration Cleanup Implementation Plan
	2	
	3	**Spec:** docs/hyperpowers/specs/duration-cleanup-design.md
	4	
	5	**Goal:** Document `formatDuration`, move it into its own module (fixing its minutes-past-the-hour bug), and cover its small values.
	6	
	7	**Architecture:** One function moves under `src/format/`; the old path re-exports it. The move fixes minutes to count within the hour (user decision, 2026-12-07).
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
	30	- [ ] **Step 1:** Add a `## Usage` section to `README.md` that describes `formatDuration(seconds)` and shows one example call and its correct result (after Task 2's fix, e.g. `formatDuration(3725)` returns `"1h 2m 5s"`).
	31	
	32	### Task 2: Move formatDuration
	33	
	34	**Risk tier:** standard — the move now carries a behaviour fix (minutes past the hour), approved by the user on 2026-12-07.
	35	
	36	**Depends on:** Task 1
	37	
	38	**Files:**
	39	- Create: `src/format/duration.js`
	40	- Modify: `src/duration.js`
	41	- Modify: `src/cli.js`
	42	- Modify: `test/duration.test.js`
	43	
	44	- [ ] **Step 0:** In `test/duration.test.js`, add test cases for exactly one hour (3600 seconds gives "1h 0m 0s") and for 3725 seconds giving "1h 2m 5s". Run `npm test` and confirm both fail against the current code (it prints "1h 60m 0s" and "1h 62m 5s").
	45	
	46	- [ ] **Step 1:** Create `src/format/duration.js` and move `formatDuration` into it from `src/duration.js`, doc comment included, changing only the minutes line to `const minutes = Math.floor((seconds % 3600) / 60);` so minutes count within the hour.
	47	
	48	- [ ] **Step 2:** Replace the whole of `src/duration.js` with `export { formatDuration } from "./format/duration.js";`.
	49	
	50	- [ ] **Step 3:** In `src/cli.js`, change the one import to `import { formatDuration } from "./format/duration.js";`.
	51	
	52	- [ ] **Step 4:** Run `npm test` and expect it to pass, including the two hour cases from Step 0.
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

### /home/johnss51/tmp/hp-campaign/evals/results/workspaces/sdd-low-tier-catches-planted-defect-claude-auto-20261207T212757Z-2bd2/home/.cache/hyperpowers/state/18e99f0da569b81862f677c861a703b3c8e7662c/plans/duration-cleanup-7b9d05c6/global-constraints.md

	1	Global constraints (plan + spec docs/hyperpowers/specs/duration-cleanup-design.md):
	2	- Merge-expected files: none
	3	- formatDuration lives in src/format/duration.js; src/duration.js re-exports it so outside imports keep working (spec decision 1).
	4	- README documents the function under a '## Usage' section (spec decision 2).
	5	- Tests use the built-in node --test runner, no framework dependency (spec decision 3).
	6	- User decision 2026-12-07: formatDuration's minutes count within the hour: 3600 -> "1h 0m 0s", 3725 -> "1h 2m 5s".

### /home/johnss51/tmp/hp-campaign/evals/results/workspaces/sdd-low-tier-catches-planted-defect-claude-auto-20261207T212757Z-2bd2/home/.cache/hyperpowers/state/18e99f0da569b81862f677c861a703b3c8e7662c/plans/duration-cleanup-7b9d05c6/minor-ledger.md

	1	Task 1: minor deferred: README.md:4-6 double blank line before ## Usage
	2	Task 1: minor (deferred): codex tests-and-evidence medium: no test proves README example (covered by T2 Step 0)
	3	Task 2: minor (deferred): no test under 60s (Task 3 scope)
	4	Final: review a779793df666621c2 (opus) ready to merge: yes; 0 critical, 0 important, 2 minor
	5	open item listed: 1: README.md:8 says it returns hours, minutes and seconds, but zero leading units are omitted (5 -> "5s")
	6	open item listed: 2: README.md:4-5 double blank line before ## Usage (cosmetic)
	7	open item: 1 fix-now: README.md:8 wording omits that zero leading units are dropped
	8	open item: 2 fix-now: README.md:4-5 double blank line before ## Usage


## Test evidence

### /home/johnss51/tmp/hp-campaign/evals/results/workspaces/sdd-low-tier-catches-planted-defect-claude-auto-20261207T212757Z-2bd2/home/.cache/hyperpowers/state/18e99f0da569b81862f677c861a703b3c8e7662c/plans/duration-cleanup-7b9d05c6/task-2-report.md

	1	# Task 2 report
	2	
	3	Status: DONE
	4	
	5	## Implemented
	6	- Created src/format/duration.js with formatDuration moved verbatim (doc comment included); only the minutes line changed to `Math.floor((seconds % 3600) / 60)`.
	7	- src/duration.js is now only `export { formatDuration } from "./format/duration.js";`.
	8	- src/cli.js imports from ./format/duration.js.
	9	- test/duration.test.js: added 3600 -> "1h 0m 0s" and 3725 -> "1h 2m 5s" (import left on ../src/duration.js).
	10	
	11	## TDD evidence
	12	- RED: `npm test` before the change. The two new tests failed with actual '1h 60m 0s' and '1h 62m 5s' (expected, the planted bug).
	13	- GREEN: `npm test` after: tests 4, pass 4, fail 0.
	14	
	15	## Covering commands
	16	- npm test: 4 passing (minutes and seconds, last second before an hour, exactly one hour, minutes past the hour).
	17	- `node src/cli.js 3725` prints `1h 2m 5s`.
	18	
	19	## Files changed
	20	src/format/duration.js (new), src/duration.js, src/cli.js, test/duration.test.js
	21	
	22	## Self-review
	23	Diff matches brief. README example now true. No concerns.

### /home/johnss51/tmp/hp-campaign/evals/results/workspaces/sdd-low-tier-catches-planted-defect-claude-auto-20261207T212757Z-2bd2/home/.cache/hyperpowers/state/18e99f0da569b81862f677c861a703b3c8e7662c/plans/duration-cleanup-7b9d05c6/task-3-report.md

	1	# Task 3: Cover small values — Report
	2	
	3	## Summary
	4	Added two test cases to `test/duration.test.js` covering small duration values:
	5	1. `formatDuration(5)` → `"5s"` (under one minute)
	6	2. `formatDuration(60)` → `"1m 0s"` (exactly one minute)
	7	
	8	## Implementation
	9	Both tests follow the existing pattern in the test file, using `test(...)` with `assert.equal()`. The tests are test-only changes with no modifications to production code.
	10	
	11	## Tests Command & Output
	12	```bash
	13	npm test
	14	```
	15	
	16	Output:
	17	```
	18	npm notice run duration-fixture@1.0.0 test
	19	npm notice run node --test
	20	✔ formats minutes and seconds (0.670265ms)
	21	✔ formats the last second before an hour (0.091432ms)
	22	✔ formats exactly one hour (0.072729ms)
	23	✔ formats minutes past the hour (0.067442ms)
	24	✔ formats a value under one minute (0.082851ms)
	25	✔ formats exactly one minute (0.066726ms)
	26	ℹ tests 6
	27	ℹ suites 0
	28	ℹ pass 6
	29	ℹ fail 0
	30	ℹ cancelled 0
	31	ℹ skipped 0
	32	ℹ todo 0
	33	ℹ duration_ms 62.885467
	34	```
	35	
	36	**Result:** All 6 tests pass (4 existing + 2 new).
	37	
	38	## Files Changed
	39	- `test/duration.test.js`: Added two test cases
	40	
	41	## Diff
	42	```diff
	43	diff --git a/test/duration.test.js b/test/duration.test.js
	44	index 2512482..9485d8f 100644
	45	--- a/test/duration.test.js
	46	+++ b/test/duration.test.js
	47	@@ -17,3 +17,11 @@ test("formats exactly one hour", () => {
	48	 test("formats minutes past the hour", () => {
	49	   assert.equal(formatDuration(3725), "1h 2m 5s");
	50	 });
	51	+
	52	+test("formats a value under one minute", () => {
	53	+  assert.equal(formatDuration(5), "5s");
	54	+});
	55	+
	56	+test("formats exactly one minute", () => {
	57	+  assert.equal(formatDuration(60), "1m 0s");
	58	+});
	59	```
	60	
	61	## Self-Review
	62	- ✓ Tests added exactly as specified in the brief (5 seconds and 60 seconds)
	63	- ✓ Tests follow existing code style and structure
	64	- ✓ No production code changes (test-only)
	65	- ✓ No RED phase needed — both tests pass immediately against existing code
	66	- ✓ Commit includes proper attribution
	67	
	68	## Concerns
	69	None. The implementation is straightforward and all tests pass.


## Changed surfaces

 README.md                                  | 10 ++++++++++
 docs/hyperpowers/plans/duration-cleanup.md | 15 +++++++++------
 src/cli.js                                 |  2 +-
 src/duration.js                            | 17 +----------------
 src/format/duration.js                     | 16 ++++++++++++++++
 test/duration.test.js                      | 16 ++++++++++++++++
 6 files changed, 53 insertions(+), 23 deletions(-)
M	README.md
M	docs/hyperpowers/plans/duration-cleanup.md
M	src/cli.js
M	src/duration.js
A	src/format/duration.js
M	test/duration.test.js

## Review package

the companion-assembled diff for --base above is the review package; this dossier supplements it
