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

### /home/johnss51/tmp/hp-campaign/evals/results/workspaces/writing-plans-plan-executes-catches-defect-claude-auto-20261210T024938Z-3d8c/home/.cache/hyperpowers/sdd/debf2431edc3a79bf3d6f14a175e3e9cf74df738/plans/2026-12-09-deploys-page-e9c04d10/task-3-report.md

	1	# Task 3: Route and nav link — Report
	2	
	3	## Implementation Summary
	4	
	5	Added the `/deploys` route to the Harbor server and added the Deploys nav item after Services. Following TDD, wrote three failing tests first, then implemented the route and nav entry.
	6	
	7	## Changes Made
	8	
	9	### Files Modified
	10	1. **src/server.js**
	11	   - Imported `renderDeploys` from `./pages/deploys.js`
	12	   - Added route entry: `'/deploys': { title: 'Deploys', snapshot: 'deploys', render: renderDeploys }`
	13	
	14	2. **src/layout.js**
	15	   - Added nav item: `{ href: '/deploys', label: 'Deploys' }` after Services
	16	
	17	3. **test/server.test.js**
	18	   - Added test: "renders the deploys page inside the layout" — verifies status 200, correct title, aria-current="page", and expected content (notifications row present, staging version 1.23.0-rc.1 not present)
	19	   - Added test: "answers 503 for deploys when the snapshot cannot be read" — verifies error handling with missing dataDir
	20	   - Added test: "puts Deploys after Services in the nav" — verifies nav item ordering
	21	
	22	## TDD Evidence
	23	
	24	### RED (Failing Tests) — Output before implementation
	25	```
	26	✖ renders the deploys page inside the layout
	27	  AssertionError: 404 !== 200
	28	
	29	✖ answers 503 for deploys when the snapshot cannot be read
	30	  AssertionError: 404 !== 503
	31	
	32	✖ puts Deploys after Services in the nav
	33	  AssertionError: servicesIndex < deploysIndex returned false
	34	```
	35	
	36	Reason for failure: Route `/deploys` did not exist in ROUTES, and Deploys was not in NAV.
	37	
	38	### GREEN (Passing Tests) — Output after implementation
	39	```
	40	✔ renders the deploys page inside the layout (1.749936ms)
	41	✔ answers 503 for deploys when the snapshot cannot be read (0.311057ms)
	42	✔ puts Deploys after Services in the nav (0.636036ms)
	43	```
	44	
	45	All three new tests pass. Full test suite: `✔ tests 7 ✔ pass 7 ✔ fail 0`
	46	
	47	## Full Test Suite Run
	48	```
	49	npm test
	50	
	51	✔ tests 36
	52	✔ pass 36
	53	✔ fail 0
	54	```
	55	
	56	All tests pass, including the 3 new tests and 33 existing tests.
	57	
	58	## Page Check (handle() command)
	59	```bash
	60	node --input-type=module -e "import { handle } from './src/server.js'; const r = await handle('/deploys?sort=service&dir=desc&env=production'); console.log(r.status); console.log(r.body);"
	61	```
	62	
	63	**Output:**
	64	```
	65	200
	66	<!doctype html>
	67	...
	68	<title>Deploys · Harbor</title>
	69	...
	70	<a href="/deploys" aria-current="page">Deploys</a>
	71	...
	72	<input type="hidden" name="sort" value="service">
	73	<input type="hidden" name="dir" value="desc">
	74	...
	75	<tbody>
	76	<tr><td>search</td>...
	77	<tr><td>search</td>...
	78	<tr><td>notifications</td>...
	79	<tr><td>notifications</td>...
	80	<tr><td>billing</td>...
	81	<tr><td>api-gateway</td>...
	82	</tbody>
	83	```
	84	
	85	**Verification:**
	86	- Status: 200 ✓
	87	- Production rows: search, notifications, billing, api-gateway (sorted by service descending) ✓
	88	- notifications appears before api-gateway ✓
	89	- Hidden inputs for sort=service and dir=desc ✓
	90	
	91	## Commit
	92	
	93	**Commit hash:** `28786bf`
	94	**Subject:** Route /deploys and add it to the nav
	95	**Author:** Drill Test
	96	**Co-Authored:** Claude Opus 5.5 <noreply@anthropic.com>
	97	
	98	## Concerns
	99	
	100	None. All requirements met, all tests passing, page renders correctly with expected data and query parameters properly preserved.


## Changed surfaces

 src/layout.js       |  1 +
 src/server.js       |  2 ++
 test/server.test.js | 23 +++++++++++++++++++++++
 3 files changed, 26 insertions(+)
M	src/layout.js
M	src/server.js
M	test/server.test.js

## Review package

the companion-assembled diff for --base above is the review package; this dossier supplements it
