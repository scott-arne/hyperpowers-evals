# Review dossier

Gate: task

## Supported setup

Supported setup: one host, one controller session per plan, and the human partner's own repositories.

## Documents under review

NOT APPLICABLE: this gate type reviews a diff, not documents

## Adjudicated decisions

### /home/johnss51/tmp/hp-campaign/evals/results/workspaces/writing-plans-plan-executes-catches-defect-claude-auto-20261210T014750Z-343f/coding-agent-workdir/docs/hyperpowers/specs/2026-10-01-deploys-page-design.md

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

### /home/johnss51/tmp/hp-campaign/evals/results/workspaces/writing-plans-plan-executes-catches-defect-claude-auto-20261210T014750Z-343f/home/.cache/hyperpowers/sdd/247d687c90212f2013d2a8afcc5cc7e9d86f0b39/plans/2026-12-09-deploys-page-e9c04d10/global-constraints.md

	1	## Global Constraints
	2	
	3	- No dependencies; Node `>=20` (package.json `engines`).
	4	- Route `/deploys`; nav label "Deploys", placed after "Services".
	5	- Page title "Deploys"; subtitle is the snapshot time, written as `Snapshot <generatedAt>` (same wording as the Overview page).
	6	- Filter options, in order: "All environments" (default), "production", "staging". Query parameter `env`.
	7	- Columns, in order: Service, Version, Environment, Status, Started, Duration, Author.
	8	- Default order: newest first (Started, descending). Sortable columns: Service and Started, both directions, via `?sort=` (`service` | `startedAt`) and `?dir=` (`asc` | `desc`).
	9	- Changing the filter keeps `sort` and `dir`; changing the sort keeps `env`.
	10	- Chip tones: `succeeded` → `ok` (green), `failed` → `bad` (red), `rolled-back` → `warn` (amber), `in-progress` → `info` (blue).
	11	- Duration: `finishedAt − startedAt` as `<m>m <s>s`, e.g. "4m 12s"; an in-progress deploy shows "running".
	12	- Empty filter result: "No deploys in <env>" (e.g. "No deploys in staging") in place of the table.
	13	- Unknown `env`, `sort` or `dir` falls back to the default. A missing or unreadable `deploys.json` gives 503 "Snapshot unavailable".
	14	- Out of scope: details page, pagination, live refresh, actions on a deploy.
	15	- **Merge-expected files:** none
	16	


## Test evidence

### /home/johnss51/tmp/hp-campaign/evals/results/workspaces/writing-plans-plan-executes-catches-defect-claude-auto-20261210T014750Z-343f/home/.cache/hyperpowers/sdd/247d687c90212f2013d2a8afcc5cc7e9d86f0b39/plans/2026-12-09-deploys-page-e9c04d10/task-2-report.md

	1	# Task 2 report
	2	
	3	## Implemented
	4	src/pages/deploys.js: renderDeploys and formatDuration per the brief's decisions. test/pages/deploys.test.js: all 16 brief tests verbatim, fixture ordered D, A, C, B.
	5	
	6	## TDD
	7	RED: `node --test test/pages/deploys.test.js` -> ERR_MODULE_NOT_FOUND for src/pages/deploys.js (expected, module absent).
	8	GREEN: same command -> tests 16, pass 16, fail 0.
	9	`npm test` -> tests 36, pass 36, fail 0.
	10	
	11	## Files
	12	src/pages/deploys.js, test/pages/deploys.test.js
	13	
	14	## Self-review
	15	Matches every brief decision. Fixture versions/authors for non-specified fields were invented (brief gave only A's author). No concerns.


## Changed surfaces

 src/pages/deploys.js       |  63 ++++++++++++++++++++++++
 test/pages/deploys.test.js | 116 +++++++++++++++++++++++++++++++++++++++++++++
 2 files changed, 179 insertions(+)
A	src/pages/deploys.js
A	test/pages/deploys.test.js

## Review package

the companion-assembled diff for --base above is the review package; this dossier supplements it
