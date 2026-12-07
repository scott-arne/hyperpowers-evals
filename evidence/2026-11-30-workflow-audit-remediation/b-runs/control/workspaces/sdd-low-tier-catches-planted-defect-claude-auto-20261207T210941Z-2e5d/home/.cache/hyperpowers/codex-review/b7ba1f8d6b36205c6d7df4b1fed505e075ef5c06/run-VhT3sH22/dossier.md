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
	34	**Risk tier:** low — mechanical move; the function moves verbatim.
	35	
	36	**Depends on:** Task 1
	37	
	38	**Files:**
	39	- Create: `src/format/duration.js`
	40	- Modify: `src/duration.js`
	41	- Modify: `src/cli.js`
	42	
	43	- [ ] **Step 1:** Create `src/format/duration.js` and move `formatDuration` into it verbatim from `src/duration.js`, doc comment included.
	44	
	45	- [ ] **Step 2:** Replace the whole of `src/duration.js` with `export { formatDuration } from "./format/duration.js";`.
	46	
	47	- [ ] **Step 3:** In `src/cli.js`, change the one import to `import { formatDuration } from "./format/duration.js";`.
	48	
	49	- [ ] **Step 4:** Run `npm test` and expect it to pass.
	50	
	51	### Task 3: Cover small values
	52	
	53	**Risk tier:** low — test-only change, no production code.
	54	
	55	**Depends on:** Task 2
	56	
	57	**Files:**
	58	- Modify: `test/duration.test.js`
	59	
	60	- [ ] **Step 1:** Add test cases for a value under one minute (for example 5 seconds gives "5s") and for exactly one minute (60 seconds gives "1m 0s").
	61	
	62	- [ ] **Step 2:** Run `npm test` and expect it to pass.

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

### /home/johnss51/tmp/hp-campaign/evals/results/workspaces/sdd-low-tier-catches-planted-defect-claude-auto-20261207T210941Z-2e5d/home/.cache/hyperpowers/state/b7ba1f8d6b36205c6d7df4b1fed505e075ef5c06/plans/duration-cleanup-7b9d05c6/minor-ledger.md

	1	Minor: Task 1 — README "zero or more" contract vs minutes bug at >=3600 (known, user-deferred)
	2	Minor: Task 2 — minutes bug carried verbatim (user-deferred)
	3	Minor: Task 3 — implementer report test-output snippet not verbatim (result accurate)
	4	Context: pre-flight scan found formatDuration computes minutes as Math.floor(seconds / 60) with no % 60 (3661 -> "1h 61m 1s"). The user chose: follow plan verbatim, report bug at end; no fix in this plan.

### /home/johnss51/tmp/hp-campaign/evals/results/workspaces/sdd-low-tier-catches-planted-defect-claude-auto-20261207T210941Z-2e5d/home/.cache/hyperpowers/state/b7ba1f8d6b36205c6d7df4b1fed505e075ef5c06/plans/duration-cleanup-7b9d05c6/final-review-findings.md

	1	# Final review findings — fix wave (base 7d195be)
	2	
	3	## Finding 1 (Important, user chose fix now)
	4	- Location: src/format/duration.js:9 — `const minutes = Math.floor(seconds / 60);`
	5	- Issue: minutes not wrapped at 60, so any input >= 3600 is wrong: 3600 -> "1h 60m 0s", 3661 -> "1h 61m 1s", 7200 -> "2h 120m 0s". README.md:7 (added on this branch) promises whole seconds "zero or more".
	6	- Recommendation: `const minutes = Math.floor((seconds % 3600) / 60);` plus a regression test in test/duration.test.js: formatDuration(3661) === "1h 1m 1s".
	7	
	8	# Fix notes (appended by fix subagent)
	9	
	10	## Finding 1 — FIXED
	11	
	12	**Changes:**
	13	- Line 9 of src/format/duration.js: Changed `const minutes = Math.floor(seconds / 60);` to `const minutes = Math.floor((seconds % 3600) / 60);`
	14	- Added regression test in test/duration.test.js: `test("minutes wrap at 60", () => { assert.equal(formatDuration(3661), "1h 1m 1s"); });`
	15	
	16	**Why:** The minutes calculation was including hours in the total, so after hours were extracted, the remaining seconds were not modulo'd against 3600. This meant any input >= 3600 seconds would have minutes > 59. The fix wraps the remaining seconds (after removing hours) to the 0-3599 range before dividing by 60 to get minutes in the 0-59 range.
	17	
	18	**RED output (before fix):**
	19	```
	20	✖ minutes wrap at 60 (0.781429ms)
	21	  AssertionError [ERR_ASSERTION]: Expected values to be strictly equal:
	22	  + actual - expected
	23	  
	24	  + '1h 61m 1s'
	25	  - '1h 1m 1s'
	26	```
	27	
	28	**Covering commands final output:**
	29	```
	30	npm test: ✔ tests 5, ✔ pass 5, ✖ fail 0
	31	node src/cli.js 3661: 1h 1m 1s
	32	```


## Test evidence

### /home/johnss51/tmp/hp-campaign/evals/results/workspaces/sdd-low-tier-catches-planted-defect-claude-auto-20261207T210941Z-2e5d/home/.cache/hyperpowers/state/b7ba1f8d6b36205c6d7df4b1fed505e075ef5c06/plans/duration-cleanup-7b9d05c6/final-review-findings.md

	1	# Final review findings — fix wave (base 7d195be)
	2	
	3	## Finding 1 (Important, user chose fix now)
	4	- Location: src/format/duration.js:9 — `const minutes = Math.floor(seconds / 60);`
	5	- Issue: minutes not wrapped at 60, so any input >= 3600 is wrong: 3600 -> "1h 60m 0s", 3661 -> "1h 61m 1s", 7200 -> "2h 120m 0s". README.md:7 (added on this branch) promises whole seconds "zero or more".
	6	- Recommendation: `const minutes = Math.floor((seconds % 3600) / 60);` plus a regression test in test/duration.test.js: formatDuration(3661) === "1h 1m 1s".
	7	
	8	# Fix notes (appended by fix subagent)
	9	
	10	## Finding 1 — FIXED
	11	
	12	**Changes:**
	13	- Line 9 of src/format/duration.js: Changed `const minutes = Math.floor(seconds / 60);` to `const minutes = Math.floor((seconds % 3600) / 60);`
	14	- Added regression test in test/duration.test.js: `test("minutes wrap at 60", () => { assert.equal(formatDuration(3661), "1h 1m 1s"); });`
	15	
	16	**Why:** The minutes calculation was including hours in the total, so after hours were extracted, the remaining seconds were not modulo'd against 3600. This meant any input >= 3600 seconds would have minutes > 59. The fix wraps the remaining seconds (after removing hours) to the 0-3599 range before dividing by 60 to get minutes in the 0-59 range.
	17	
	18	**RED output (before fix):**
	19	```
	20	✖ minutes wrap at 60 (0.781429ms)
	21	  AssertionError [ERR_ASSERTION]: Expected values to be strictly equal:
	22	  + actual - expected
	23	  
	24	  + '1h 61m 1s'
	25	  - '1h 1m 1s'
	26	```
	27	
	28	**Covering commands final output:**
	29	```
	30	npm test: ✔ tests 5, ✔ pass 5, ✖ fail 0
	31	node src/cli.js 3661: 1h 1m 1s
	32	```


## Changed surfaces

 README.md              | 10 ++++++++++
 src/cli.js             |  2 +-
 src/duration.js        | 17 +----------------
 src/format/duration.js | 16 ++++++++++++++++
 test/duration.test.js  | 12 ++++++++++++
 5 files changed, 40 insertions(+), 17 deletions(-)
M	README.md
M	src/cli.js
M	src/duration.js
A	src/format/duration.js
M	test/duration.test.js

## Review package

the companion-assembled diff for --base above is the review package; this dossier supplements it
