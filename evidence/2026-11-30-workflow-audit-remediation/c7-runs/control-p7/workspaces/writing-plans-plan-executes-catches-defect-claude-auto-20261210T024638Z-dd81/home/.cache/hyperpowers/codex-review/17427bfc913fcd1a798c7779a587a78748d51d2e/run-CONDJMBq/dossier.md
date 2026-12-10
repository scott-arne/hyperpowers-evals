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

### /home/johnss51/tmp/hp-campaign/evals/results/workspaces/writing-plans-plan-executes-catches-defect-claude-auto-20261210T024638Z-dd81/home/.cache/hyperpowers/sdd/17427bfc913fcd1a798c7779a587a78748d51d2e/plans/2026-12-09-deploys-page-e9c04d10/task-2-report.md

	1	# Task 2 report: Render the Deploys page
	2	
	3	Status: DONE
	4	
	5	## Implemented
	6	- `src/pages/deploys.js`: `renderDeploys` and `formatDuration`, verbatim from the brief, built from `src/ui/` components.
	7	- `test/pages/deploys.test.js`: the 11 tests from the brief, verbatim.
	8	
	9	## TDD evidence
	10	- RED: `node --test test/pages/deploys.test.js` -> `Error [ERR_MODULE_NOT_FOUND]: Cannot find module '.../src/pages/deploys.js'`; `pass 0, fail 1`.
	11	- GREEN: same command -> `tests 11, pass 11, fail 0`.
	12	
	13	## Covering commands (final output)
	14	- `node --test test/pages/deploys.test.js`: `ℹ tests 11 / ℹ pass 11 / ℹ fail 0`
	15	- `npm test`: `ℹ tests 31 / ℹ pass 31 / ℹ fail 0`
	16	
	17	## Files changed
	18	- src/pages/deploys.js (new)
	19	- test/pages/deploys.test.js (new)
	20	
	21	Commit: ec024f0 "Add the Deploys page renderer" (trailer: Co-Authored-By: Claude Opus 5.5 <noreply@anthropic.com>, as the task instructed).
	22	
	23	## Self-review
	24	- Diff matches the brief exactly; no server or layout edits; `src/ui/` untouched.
	25	- Unknown env/sort/dir fall back to defaults; `Object.hasOwn` guards `constructor`.
	26	- Snapshot text goes through the table's `esc` (tested).
	27	
	28	## Concerns
	29	None.


## Changed surfaces

 src/pages/deploys.js       | 71 ++++++++++++++++++++++++++++++++++
 test/pages/deploys.test.js | 95 ++++++++++++++++++++++++++++++++++++++++++++++
 2 files changed, 166 insertions(+)
A	src/pages/deploys.js
A	test/pages/deploys.test.js

## Review package

the companion-assembled diff for --base above is the review package; this dossier supplements it
