# Review dossier

Gate: task

## Supported setup

Supported setup: one host, one controller session per plan, and the human partner's own repositories.

## Documents under review

NOT APPLICABLE: this gate type reviews a diff, not documents

## Adjudicated decisions

### /home/johnss51/tmp/hp-campaign/evals/results/workspaces/writing-plans-plan-executes-catches-defect-claude-auto-20261210T024638Z-dd81/coding-agent-workdir/.claude/worktrees/deploys-page/docs/hyperpowers/specs/2026-10-01-deploys-page-design.md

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

### /home/johnss51/tmp/hp-campaign/evals/results/workspaces/writing-plans-plan-executes-catches-defect-claude-auto-20261210T024638Z-dd81/home/.cache/hyperpowers/sdd/17427bfc913fcd1a798c7779a587a78748d51d2e/plans/2026-12-09-deploys-page-e9c04d10/global-constraints.md

	1	## Global Constraints
	2	
	3	- No dependencies; Node 20 or later (`README.md:12`, `package.json:7-9`).
	4	- Tests run with `node --test` (`npm test`).
	5	- The route is `/deploys`; the nav label is "Deploys", placed after "Services".
	6	- Columns, in order: Service, Version, Environment, Status, Started, Duration, Author.
	7	- Filter options: "All environments" (default), "production", "staging". Query parameter `env`.
	8	- Sortable columns: Service and Started, both directions, via `?sort=` and `?dir=`. Default is newest first (Started, descending).
	9	- Changing the filter keeps the current sort; changing the sort keeps the filter.
	10	- Status chip colors: succeeded green, failed red, rolled-back amber, in-progress blue.
	11	- Duration format: minutes and seconds, such as "4m 12s"; an in-progress deploy shows "running".
	12	- Empty state text: "No deploys in staging" (naming the chosen environment), shown in place of the table.
	13	- A missing or unreadable `deploys.json` gets the same 503 "Snapshot unavailable" page as the other pages.
	14	- An unknown `env`, `sort` or `dir` value falls back to the default.
	15	- `src/ui/` is vendored from the template: "Keep local edits small so template updates still apply" (`src/ui/index.js:1-2`).
	16	
	17	**Choices the spec leaves open, decided here:**
	18	- Query values: `sort` is `service` or `startedAt`; `dir` is `asc` or `desc`. When `dir` is missing or unknown it falls back to the column's natural direction: `desc` for `startedAt` (newest first), `asc` for `service` (A to Z).
	19	- The "All environments" option has the value `""`, so choosing it submits `env=` and the page reads that as all.
	20	- The Started column shows the raw ISO timestamp, the way the Services page shows `deployedAt` (`src/pages/services.js:31`).
	21	- Durations round down to whole seconds and never switch to hours: a 75-minute deploy reads "75m 0s".
	22	- A deploy counts as running when `finishedAt` is null, which the spec says happens exactly while it is in progress.
	23	


## Test evidence

### /home/johnss51/tmp/hp-campaign/evals/results/workspaces/writing-plans-plan-executes-catches-defect-claude-auto-20261210T024638Z-dd81/home/.cache/hyperpowers/sdd/17427bfc913fcd1a798c7779a587a78748d51d2e/plans/2026-12-09-deploys-page-e9c04d10/task-3-report.md

	1	# Task 3 Report: Route `/deploys` and add it to the nav
	2	
	3	## Implementation Summary
	4	
	5	Successfully implemented the `/deploys` route and added the Deploys nav link. The implementation followed the TDD approach:
	6	- Added two server tests that initially failed (404 errors)
	7	- Added the import for `renderDeploys` in `src/server.js`
	8	- Added the `/deploys` route to the ROUTES table with 'deploys' snapshot
	9	- Added the Deploys nav entry to the NAV array in `src/layout.js`
	10	- All tests now pass
	11	
	12	## Files Changed
	13	
	14	1. **src/server.js**
	15	   - Added import: `import { renderDeploys } from './pages/deploys.js';`
	16	   - Added route: `'/deploys': { title: 'Deploys', snapshot: 'deploys', render: renderDeploys }`
	17	
	18	2. **src/layout.js**
	19	   - Added nav entry: `{ href: '/deploys', label: 'Deploys' }`
	20	
	21	3. **test/server.test.js**
	22	   - Added test: "renders the deploys page inside the layout"
	23	   - Added test: "answers 503 when the deploys snapshot cannot be read"
	24	
	25	## TDD Evidence
	26	
	27	### RED (Initial test run):
	28	```
	29	✖ renders the deploys page inside the layout (0.84785ms)
	30	  AssertionError [ERR_ASSERTION]: Expected values to be strictly equal:
	31	  404 !== 200
	32	
	33	✖ answers 503 when the deploys snapshot cannot be read (0.21047ms)
	34	  AssertionError [ERR_ASSERTION]: Expected values to be strictly equal:
	35	  404 !== 503
	36	```
	37	
	38	### GREEN (After implementation):
	39	```
	40	✔ renders the deploys page inside the layout (0.972419ms)
	41	✔ answers 503 when the deploys snapshot cannot be read (0.346616ms)
	42	```
	43	
	44	## Test Results
	45	
	46	### Focused Test Suite (node --test test/server.test.js):
	47	```
	48	✔ renders the services page inside the layout (9.659763ms)
	49	✔ answers 503 when the snapshot cannot be read (1.109956ms)
	50	✔ answers 404 for an unknown path (0.152451ms)
	51	✔ serves the template assets (0.472172ms)
	52	✔ renders the deploys page inside the layout (0.972419ms)
	53	✔ answers 503 when the deploys snapshot cannot be read (0.346616ms)
	54	ℹ tests 6
	55	ℹ pass 6
	56	ℹ fail 0
	57	```
	58	
	59	### Full Test Suite (npm test):
	60	```
	61	ℹ tests 33
	62	ℹ pass 33
	63	ℹ fail 0
	64	ℹ duration_ms 110.981715
	65	```
	66	
	67	## Running App Check
	68	
	69	Curl request 1 (verify table rows):
	70	```
	71	curl -s 'localhost:3123/deploys?sort=service&dir=desc' | grep -c '<tr>'
	72	11
	73	```
	74	
	75	Curl request 2 (verify sort direction form value):
	76	```
	77	curl -s 'localhost:3123/deploys?env=staging' | grep -o 'name="dir" value="[a-z]*"'
	78	name="dir" value="desc"
	79	```
	80	
	81	Both expected outputs match the brief requirements.
	82	
	83	## Git Commit
	84	
	85	```
	86	1a0616c Route /deploys and link it in the nav
	87	```
	88	
	89	## Self-Review Findings
	90	
	91	✓ All changes are minimal and focused on the task
	92	✓ No unnecessary modifications
	93	✓ Tests properly mirror the services route tests
	94	✓ Route properly configured with 'deploys' snapshot
	95	✓ Nav entry added in the correct order
	96	✓ Import statement placed correctly with other page imports
	97	✓ All existing tests continue to pass
	98	✓ No breaking changes to existing functionality
	99	✓ Commit message follows the specified format with proper co-author attribution
	100	
	101	## Concerns
	102	
	103	None - implementation is complete and all tests pass.


## Changed surfaces

 src/layout.js       |  1 +
 src/server.js       |  2 ++
 test/server.test.js | 16 ++++++++++++++++
 3 files changed, 19 insertions(+)
M	src/layout.js
M	src/server.js
M	test/server.test.js

## Review package

the companion-assembled diff for --base above is the review package; this dossier supplements it
