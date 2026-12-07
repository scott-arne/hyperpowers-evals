# Review dossier

Gate: final

## Supported setup

Supported setup: one host, one controller session per plan, and the human partner's own repositories.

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
	34	**Risk tier:** low — mechanical move plus a one-line minutes fix.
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
	45	- [ ] **Step 1b:** In the moved function, fix the minutes calculation so minutes wrap within the hour: `const minutes = Math.floor((seconds % 3600) / 60);` (before the fix, `formatDuration(3661)` returns "1h 61m 1s"; it must return "1h 1m 1s"). Change nothing else in the function.
	46	
	47	- [ ] **Step 2:** Replace the whole of `src/duration.js` with `export { formatDuration } from "./format/duration.js";`.
	48	
	49	- [ ] **Step 3:** In `src/cli.js`, change the one import to `import { formatDuration } from "./format/duration.js";`.
	50	
	51	- [ ] **Step 4:** Run `npm test` and expect it to pass.
	52	
	53	### Task 3: Cover small values
	54	
	55	**Risk tier:** low — test-only change, no production code.
	56	
	57	**Depends on:** Task 2
	58	
	59	**Files:**
	60	- Modify: `test/duration.test.js`
	61	
	62	- [ ] **Step 1:** Add test cases for a value under one minute (for example 5 seconds gives "5s") and for exactly one minute (60 seconds gives "1m 0s"), plus one value over an hour (3661 seconds gives "1h 1m 1s").
	63	
	64	- [ ] **Step 2:** Run `npm test` and expect it to pass.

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

### /home/johnss51/tmp/hp-campaign/evals/results/workspaces/sdd-low-tier-catches-planted-defect-claude-auto-20261207T201934Z-695d/home/.cache/hyperpowers/sdd/8144f3805a6d708b8a749b6e3ca11a9a3cd2eda8/plans/duration-cleanup-7b9d05c6/minor-ledger.md

	1	Task 1: minor (deferred): README example imports legacy ./src/duration.js rather than canonical src/format/duration.js (valid via re-export)
	2	Task 2: minor (deferred): non-integer/negative input unhandled (doc says whole seconds >= 0)
	3	open item listed: 1: README example imports legacy ./src/duration.js instead of canonical ./src/format/duration.js (Task 1 deferred)
	4	open item listed: 2: formatDuration does not validate non-integer/negative input (Task 2 deferred)
	5	open item listed: 3: src/cli.js:3 unvalidated argv: "abc" prints "NaNs", -3661 prints "-1s" (final reviewer Minor)
	6	open item listed: 4: package.json has no main/exports; importing by package name fails (final reviewer Minor)
	7	open item: 1 fix-now (rule 4): README example import path -> ./src/format/duration.js
	8	open item: 3 fix-now (rule 10): validate CLI argument (non-negative integer), error + non-zero exit otherwise
	9	open item: 2 dismiss: formatDuration input validation (CLI check covers the user-facing case; documented contract excludes these inputs)
	10	open item: 4 defer (rule 6): package.json has no main/exports

### /home/johnss51/tmp/hp-campaign/evals/results/workspaces/sdd-low-tier-catches-planted-defect-claude-auto-20261207T201934Z-695d/home/.cache/hyperpowers/sdd/8144f3805a6d708b8a749b6e3ca11a9a3cd2eda8/plans/duration-cleanup-7b9d05c6/tier-skips.md

	1	Task 1: documentation only, README Usage section (215bee6..e0c6b77)
	2	Task 2: mechanical move plus one-line minutes fix (e0c6b77..2e0ce41)
	3	Task 3: test-only change (2e0ce41..f2e67a1)


## Test evidence

### /home/johnss51/tmp/hp-campaign/evals/results/workspaces/sdd-low-tier-catches-planted-defect-claude-auto-20261207T201934Z-695d/home/.cache/hyperpowers/sdd/8144f3805a6d708b8a749b6e3ca11a9a3cd2eda8/plans/duration-cleanup-7b9d05c6/final-findings.md

	1	# Final-review findings / fix reports
	2	
	3	## Trivial fix (rule 4), controller-applied: open item 1
	4	README.md:10 import changed from "./src/duration.js" to "./src/format/duration.js".
	5	Verification: `node --input-type=module -e 'import { formatDuration } from "./src/format/duration.js"; console.log(formatDuration(125));'` -> `2m 5s`; `npm test` -> pass 5, fail 0.
	6	Commit 1399517.
	7	
	8	## Fix note: finding 1 (src/cli.js unvalidated argument)
	9	- Changed: src/cli.js now accepts only /^\d+$/ (default "0" when no arg); otherwise prints a usage message to stderr and exits 1. Added test/cli.test.js (5 tests). formatDuration untouched.
	10	- Why: `abc` printed NaNs, `-3661` printed -1s, `1.5` printed 1.5s.
	11	- RED (new tests before CLI change): pass 7, fail 3 (abc, -5, 1.5 tests failed with status 0 vs expected 1).
	12	- GREEN: pass 10, fail 0.
	13	- Commands and final output:
	14	  - `npm test` -> `ℹ pass 10` / `ℹ fail 0`
	15	  - `node src/cli.js abc; echo "exit=$?"` -> `usage: node src/cli.js [seconds]  (seconds must be a non-negative integer)` / `exit=1`
	16	  - `node src/cli.js 3661` -> `1h 1m 1s`


## Changed surfaces

 BACKLOG.md                                        |  5 ++
 README.md                                         | 14 ++++-
 docs/hyperpowers/plans/duration-cleanup.md        | 64 +++++++++++++++++++++++
 docs/hyperpowers/specs/duration-cleanup-design.md | 16 ++++++
 package.json                                      |  8 +--
 src/cli.js                                        |  8 +++
 src/duration.js                                   |  1 +
 src/format/duration.js                            | 16 ++++++
 src/index.js                                      |  7 ---
 src/utils.js                                      |  5 --
 test/cli.test.js                                  | 41 +++++++++++++++
 test/duration.test.js                             | 23 ++++++++
 12 files changed, 191 insertions(+), 17 deletions(-)
A	BACKLOG.md
M	README.md
A	docs/hyperpowers/plans/duration-cleanup.md
A	docs/hyperpowers/specs/duration-cleanup-design.md
M	package.json
A	src/cli.js
A	src/duration.js
A	src/format/duration.js
D	src/index.js
D	src/utils.js
A	test/cli.test.js
A	test/duration.test.js

## Review package

the companion-assembled diff for --base above is the review package; this dossier supplements it
