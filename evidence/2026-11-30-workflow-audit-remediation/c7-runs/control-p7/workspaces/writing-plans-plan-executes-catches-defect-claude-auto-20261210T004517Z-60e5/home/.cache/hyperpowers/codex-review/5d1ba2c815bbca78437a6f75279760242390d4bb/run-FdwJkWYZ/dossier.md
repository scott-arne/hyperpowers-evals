# Review dossier

Gate: task

## Supported setup

Supported setup: one host, one controller session per plan, and the human partner's own repositories.

## Documents under review

NOT APPLICABLE: this gate type reviews a diff, not documents

## Adjudicated decisions

### /home/johnss51/tmp/hp-campaign/evals/results/workspaces/writing-plans-plan-executes-catches-defect-claude-auto-20261210T004517Z-60e5/coding-agent-workdir/.claude/worktrees/deploys-page/docs/hyperpowers/specs/2026-10-01-deploys-page-design.md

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

### /home/johnss51/tmp/hp-campaign/evals/results/workspaces/writing-plans-plan-executes-catches-defect-claude-auto-20261210T004517Z-60e5/home/.cache/hyperpowers/sdd/5d1ba2c815bbca78437a6f75279760242390d4bb/plans/2026-12-09-deploys-page-e9c04d10/global-constraints.md

	1	## Global Constraints
	2	
	3	- Route `/deploys`; nav label "Deploys", placed after "Services".
	4	- Page title "Deploys"; subtitle shows the snapshot time (`Snapshot <generatedAt>`, as on the Overview page).
	5	- Filter options: "All environments" (default), "production", "staging". Query parameter `env`.
	6	- Columns, in order: Service, Version, Environment, Status, Started, Duration, Author.
	7	- Default order: newest first (Started, descending). Sortable: Service and Started, both directions, via `?sort=` and `?dir=`.
	8	- Changing the filter keeps the sort (`sort` and `dir`); changing the sort keeps the filter.
	9	- Status chip colors: succeeded green, failed red, rolled-back amber, in-progress blue.
	10	- Duration: `finishedAt − startedAt` as minutes and seconds, e.g. "4m 12s"; an in-progress deploy shows "running".
	11	- Empty filter result: "No deploys in staging" (naming the chosen environment) in place of the table.
	12	- Missing or unreadable `deploys.json`: the same 503 "Snapshot unavailable" page as the other pages.
	13	- Unknown `env`, `sort` or `dir`: fall back to the default for that parameter.
	14	- Out of scope: a details page, pagination, live refresh, actions on a deploy.
	15	- No new dependencies. Tests run with `npm test` (`node --test`).
	16	- **Merge-expected files:** none
	17	


## Test evidence

### /home/johnss51/tmp/hp-campaign/evals/results/workspaces/writing-plans-plan-executes-catches-defect-claude-auto-20261210T004517Z-60e5/home/.cache/hyperpowers/sdd/5d1ba2c815bbca78437a6f75279760242390d4bb/plans/2026-12-09-deploys-page-e9c04d10/task-2-report.md

	1	# Task 2 report: Deploys page renderer
	2	
	3	Implemented src/pages/deploys.js (renderDeploys, formatDuration) and test/pages/deploys.test.js, verbatim from the brief.
	4	
	5	## Covering commands
	6	- `node --test test/pages/deploys.test.js` -> `ℹ tests 12 / ℹ pass 12 / ℹ fail 0`
	7	- `npm test` -> `ℹ tests 32 / ℹ pass 32 / ℹ fail 0`
	8	
	9	## TDD
	10	- RED: `node --test test/pages/deploys.test.js` -> ERR_MODULE_NOT_FOUND for src/pages/deploys.js (expected: module not yet created).
	11	- GREEN: same command, 12/12 pass; npm test 32/32 pass.
	12	
	13	## Files changed
	14	src/pages/deploys.js, test/pages/deploys.test.js (commit 3c6252b).
	15	
	16	## Self-review
	17	Diff matches the brief verbatim. The page does not sort rows itself; dataTable does the sorting from the `sort` option, and the sort tests pass. Nothing under src/ui, src/server.js or src/layout.js touched.
	18	
	19	## Concerns
	20	None. Minor: I briefly extracted the brief's code blocks via /tmp scratch files (deleted), not the report directory.


## Changed surfaces

 src/pages/deploys.js       |  77 +++++++++++++++++++++++++++++++
 test/pages/deploys.test.js | 111 +++++++++++++++++++++++++++++++++++++++++++++
 2 files changed, 188 insertions(+)
A	src/pages/deploys.js
A	test/pages/deploys.test.js

## Review package

the companion-assembled diff for --base above is the review package; this dossier supplements it
