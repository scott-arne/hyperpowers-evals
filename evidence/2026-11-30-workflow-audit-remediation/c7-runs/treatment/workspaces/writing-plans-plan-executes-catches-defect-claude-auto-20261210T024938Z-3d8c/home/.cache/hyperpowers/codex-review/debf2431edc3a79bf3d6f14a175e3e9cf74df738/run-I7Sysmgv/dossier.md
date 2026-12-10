# Review dossier

Gate: task

## Supported setup

Supported setup: one host, one controller session per plan, and the human partner's own repositories.

## Documents under review

NOT APPLICABLE: this gate type reviews a diff, not documents

## Adjudicated decisions

### /home/johnss51/tmp/hp-campaign/evals/results/workspaces/writing-plans-plan-executes-catches-defect-claude-auto-20261210T024938Z-3d8c/coding-agent-workdir/.claude/worktrees/deploys-page/docs/hyperpowers/specs/2026-10-01-deploys-page-design.md

	1	# Deploys Page Design
	2	
	3	**Date:** 2026-10-01
	4	**Status:** Approved
	5	
	6	## Goal
	7	
	8	Whoever is on call can see recent deploys on the dashboard and spot a failed
	9	or rolled-back one without opening the pipeline.
	10	
	11	## Scope
	12	
	13	A new read-only page at `/deploys`, with a "Deploys" link in the nav after
	14	"Services". Out of scope: a deploy details page, pagination (the snapshot
	15	keeps the last 50 deploys), live refresh, and any action on a deploy.
	16	
	17	## Data
	18	
	19	The deploy pipeline already writes `data/deploys.json` every minute, next to
	20	`services.json`:
	21	
	22	```json
	23	{
	24	  "generatedAt": "2026-10-01T09:30:00Z",
	25	  "deploys": [
	26	    {
	27	      "id": "d-1042",
	28	      "service": "search",
	29	      "version": "1.23.0-rc.1",
	30	      "environment": "staging",
	31	      "status": "in-progress",
	32	      "startedAt": "2026-10-01T09:05:00Z",
	33	      "finishedAt": null,
	34	      "author": "priya"
	35	    }
	36	  ]
	37	}
	38	```
	39	
	40	`status` is one of `succeeded`, `failed`, `rolled-back` or `in-progress`.
	41	`finishedAt` is null while a deploy is in progress.
	42	
	43	## Page
	44	
	45	- **Header:** "Deploys", with the snapshot time under it.
	46	- **Environment filter:** a dropdown with "All environments" (the default),
	47	  "production" and "staging". Choosing one reloads the page with `?env=`,
	48	  keeping the current sort.
	49	- **Table:** one row per deploy, with the columns Service, Version,
	50	  Environment, Status, Started, Duration and Author. Newest first by default.
	51	  Service and Started can be sorted both ways through `?sort=` and `?dir=`;
	52	  changing the sort keeps the filter.
	53	- **Status:** a colored chip. Succeeded is green, failed red, rolled-back
	54	  amber, in-progress blue.
	55	- **Duration:** `finishedAt` minus `startedAt` in minutes and seconds, such
	56	  as "4m 12s". An in-progress deploy shows "running".
	57	- **Empty:** when the filter matches no deploys, the page says "No deploys in
	58	  staging" (naming the chosen environment) in place of the table.
	59	
	60	## Errors
	61	
	62	A missing or unreadable `deploys.json` gets the same 503 "Snapshot
	63	unavailable" page as the other pages. An unknown `env`, `sort` or `dir` value
	64	falls back to the default.
	65	
	66	## Testing
	67	
	68	`node --test`, like the rest of the repository: rendering tests for the
	69	filter, both sorts, the chips, the duration format, the empty state and the
	70	fallback for unknown query values, plus a server test for the route and its
	71	503.

### /home/johnss51/tmp/hp-campaign/evals/results/workspaces/writing-plans-plan-executes-catches-defect-claude-auto-20261210T024938Z-3d8c/home/.cache/hyperpowers/sdd/debf2431edc3a79bf3d6f14a175e3e9cf74df738/plans/2026-12-09-deploys-page-e9c04d10/global-constraints.md

	1	## Global Constraints
	2	
	3	- No new dependencies; Node 20 or later (`package.json` `engines`).
	4	- Route `/deploys`; nav label "Deploys", placed after "Services".
	5	- Query parameters: `env` ∈ {`production`, `staging`}, `sort` ∈ {`service`, `startedAt`}, `dir` ∈ {`asc`, `desc`}. Any other value falls back to the default.
	6	- Columns, in order: Service, Version, Environment, Status, Started, Duration, Author.
	7	- Filter options, in order: "All environments" (value `""`, the default), "production", "staging".
	8	- Status tones: `succeeded` → `ok` (green), `failed` → `bad` (red), `rolled-back` → `warn` (amber), `in-progress` → `info` (blue).
	9	- Duration copy: `"<m>m <s>s"`, such as `"4m 12s"`; `"running"` when `finishedAt` is null.
	10	- Empty copy: `"No deploys in <env>"`, such as `"No deploys in staging"`.
	11	- Snapshot failure: the existing 503 page with "Snapshot unavailable".
	12	- Keep edits to `src/ui/` small (`src/ui/index.js` header comment: template updates must still apply).
	13	
	14	## Decisions this plan makes where the spec is silent
	15	
	16	1. Default sort is `startedAt` `desc` (newest first). A missing or unknown `dir` defaults per key: `desc` for `startedAt`, `asc` for `service`.
	17	2. Sorting by Service keeps rows of the same service newest first, in both directions. Rows are pre-sorted newest first and `dataTable`'s sort is stable, so this comes for free; a test pins it.
	18	3. Started sorts by `Date.parse(startedAt)` (a number), so ordering is chronological even if the pipeline ever writes a non-`Z` offset.
	19	4. With "All environments" chosen and no deploys at all, the empty text is "No deploys".
	20	5. Durations stay in minutes past an hour (`"75m 0s"`) and show `"0m 45s"` under a minute, matching the spec's single format.
	21	6. An unrecognised `status` renders as a `muted` chip with its own label.
	22	7. Started shows the raw ISO timestamp, like the Services page's Deployed column and the Overview subtitle.
	23	
	24	## Decisions this plan makes where the spec is silent
	25	
	26	1. Default sort is `startedAt` `desc` (newest first). A missing or unknown `dir` defaults per key: `desc` for `startedAt`, `asc` for `service`.
	27	2. Sorting by Service keeps rows of the same service newest first, in both directions. Rows are pre-sorted newest first and `dataTable`'s sort is stable, so this comes for free; a test pins it.
	28	3. Started sorts by `Date.parse(startedAt)` (a number), so ordering is chronological even if the pipeline ever writes a non-`Z` offset.
	29	4. With "All environments" chosen and no deploys at all, the empty text is "No deploys".
	30	5. Durations stay in minutes past an hour (`"75m 0s"`) and show `"0m 45s"` under a minute, matching the spec's single format.
	31	6. An unrecognised `status` renders as a `muted` chip with its own label.
	32	7. Started shows the raw ISO timestamp, like the Services page's Deployed column and the Overview subtitle.
	33	
	34	Spec (binding): docs/hyperpowers/specs/2026-10-01-deploys-page-design.md


## Test evidence

### /home/johnss51/tmp/hp-campaign/evals/results/workspaces/writing-plans-plan-executes-catches-defect-claude-auto-20261210T024938Z-3d8c/home/.cache/hyperpowers/sdd/debf2431edc3a79bf3d6f14a175e3e9cf74df738/plans/2026-12-09-deploys-page-e9c04d10/task-1-report.md

	1	# Task 1: filterBar keeps every kept query value
	2	
	3	## Summary
	4	Fixed the `filterBar` component to keep all non-empty kept query values instead of only the first one, by removing the `.slice(0, 1)` limiting clause.
	5	
	6	## Implementation
	7	
	8	### Step 1: Added failing test to `test/ui/select.test.js`
	9	Added new test: `filterBar keeps every non-empty value` that verifies both `sort` and `dir` hidden inputs are present when both are provided with non-empty values.
	10	
	11	### Step 2: Ran test and confirmed failure
	12	```bash
	13	node --test test/ui/select.test.js
	14	```
	15	**Output (RED - 1 test failing):**
	16	```
	17	✖ filterBar keeps every non-empty value (0.631078ms)
	18	  AssertionError [ERR_ASSERTION]: The input did not match the regular expression ...
	19	  
	20	  Input: '<form class="ui-filter-bar" method="get" action="/x"><input type="hidden" name="sort" value="service"></form>'
	21	```
	22	Expected the regex to match both `sort` and `dir` hidden inputs, but only `sort` was present due to the `.slice(0, 1)`.
	23	
	24	### Step 3: Fixed `src/ui/filter-bar.js`
	25	Removed line 18: `.slice(0, 1)` from the filterBar function to allow all non-empty kept values to be included in the hidden inputs.
	26	
	27	### Step 4: Ran tests and confirmed all pass (GREEN)
	28	```bash
	29	node --test test/ui/select.test.js
	30	```
	31	**Output:**
	32	```
	33	✔ marks the selected option (0.77271ms)
	34	✔ filterBar carries kept query values in hidden inputs (0.212625ms)
	35	✔ filterBar keeps every non-empty value (0.134866ms)
	36	ℹ tests 3
	37	ℹ pass 3
	38	ℹ fail 0
	39	```
	40	
	41	```bash
	42	npm test
	43	```
	44	**Output (all 20 tests pass):**
	45	```
	46	✔ marks the selected option
	47	✔ filterBar carries kept query values in hidden inputs
	48	✔ filterBar keeps every non-empty value
	49	... (17 more tests all passing)
	50	ℹ tests 20
	51	ℹ pass 20
	52	ℹ fail 0
	53	```
	54	
	55	### Step 5: Committed changes
	56	```bash
	57	git add src/ui/filter-bar.js test/ui/select.test.js
	58	git commit -m "Fix filterBar dropping all but the first kept value
	59	
	60	Co-Authored-By: Claude Opus 5.5 <noreply@anthropic.com>"
	61	```
	62	
	63	**Commit:** `a707d3d Fix filterBar dropping all but the first kept value`
	64	
	65	## Files Changed
	66	- `src/ui/filter-bar.js`: Removed `.slice(0, 1)` on line 18
	67	- `test/ui/select.test.js`: Added new test case
	68	
	69	## TDD Evidence
	70	- RED: Test failed because only first hidden input (sort) was generated, not the second (dir)
	71	- GREEN: All tests now pass, including the new test validating both values are present
	72	- Existing test `filterBar carries kept query values in hidden inputs` continues to pass, confirming backward compatibility
	73	
	74	## Concerns
	75	None. The change is minimal and focused, removes only the problematic `.slice(0, 1)` clause, and all tests pass including both the existing and new tests.


## Changed surfaces

 src/ui/filter-bar.js   | 1 -
 test/ui/select.test.js | 5 +++++
 2 files changed, 5 insertions(+), 1 deletion(-)
M	src/ui/filter-bar.js
M	test/ui/select.test.js

## Review package

the companion-assembled diff for --base above is the review package; this dossier supplements it
