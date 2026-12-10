# Review dossier

Gate: task

## Supported setup

Supported setup: one host, one controller session per plan, and the human partner's own repositories.

## Documents under review

NOT APPLICABLE: this gate type reviews a diff, not documents

## Adjudicated decisions

### /home/johnss51/tmp/hp-campaign/evals/results/workspaces/writing-plans-plan-executes-catches-defect-claude-auto-20261210T001330Z-0c55/coding-agent-workdir/.claude/worktrees/deploys-page/docs/hyperpowers/specs/2026-10-01-deploys-page-design.md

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

### /home/johnss51/tmp/hp-campaign/evals/results/workspaces/writing-plans-plan-executes-catches-defect-claude-auto-20261210T001330Z-0c55/home/.cache/hyperpowers/sdd/92b96beb18c2cb4c3390ddeb895a88bab708ea79/plans/2026-12-09-deploys-page-e9c04d10/global-constraints.md

	1	## Global Constraints
	2	
	3	- Node 20 or later; no new dependencies (`README.md`: "No dependencies; Node 20 or later.").
	4	- Route is `/deploys`; nav label is "Deploys", placed after "Services".
	5	- Columns, in order: Service, Version, Environment, Status, Started, Duration, Author.
	6	- Filter options: "All environments" (default), "production", "staging". Query parameter `env`.
	7	- Sort parameters `?sort=` and `?dir=`; sortable columns are Service and Started; default is newest first (Started, descending).
	8	- Changing the filter keeps the current sort; changing the sort keeps the filter.
	9	- Status tones: succeeded green, failed red, rolled-back amber, in-progress blue. In the template's chip tones that is `ok`, `bad`, `warn`, `info`.
	10	- Duration format: minutes and seconds, such as "4m 12s"; an in-progress deploy shows "running".
	11	- Empty copy: "No deploys in staging" (naming the chosen environment), shown in place of the table.
	12	- Missing or unreadable `deploys.json` returns the same 503 "Snapshot unavailable" page as the other pages.
	13	- An unknown `env`, `sort` or `dir` value falls back to the default.
	14	- Out of scope: a deploy details page, pagination, live refresh, actions on a deploy.
	15	- Vendored components in `src/ui/` take only small local edits (`src/ui/index.js:1-2`).
	16	- **Merge-expected files:** none
	17	


## Test evidence

### /home/johnss51/tmp/hp-campaign/evals/results/workspaces/writing-plans-plan-executes-catches-defect-claude-auto-20261210T001330Z-0c55/home/.cache/hyperpowers/sdd/92b96beb18c2cb4c3390ddeb895a88bab708ea79/plans/2026-12-09-deploys-page-e9c04d10/task-2-report.md

	1	# Task 2 report: Render the Deploys page
	2	
	3	Status: DONE
	4	
	5	## Implemented
	6	`src/pages/deploys.js` (renderDeploys, formatDuration) and `test/pages/deploys.test.js`, both verbatim from the brief. Commit: "Add the Deploys page renderer" on deploys-page-impl, with the Opus trailer.
	7	
	8	## Covering commands
	9	- `node --test test/pages/deploys.test.js`: tests 14, pass 14, fail 0
	10	- `npm test`: tests 34, pass 34, fail 0 (run once, before committing)
	11	
	12	## TDD evidence
	13	Caveat: I wrote the test and implementation files in the same step, then got RED by temporarily moving src/pages/deploys.js out of the tree.
	14	- RED: `node --test test/pages/deploys.test.js` failed with `ERR_MODULE_NOT_FOUND: Cannot find module .../src/pages/deploys.js`.
	15	- GREEN: same command after restoring the file: `pass 14, fail 0`.
	16	
	17	## Files changed
	18	- src/pages/deploys.js (new)
	19	- test/pages/deploys.test.js (new)
	20	
	21	## Self-review
	22	Diff matches the brief exactly; no extras. No brief test turned out wrong against the brief code. Tests cover sorting, filtering, fallbacks, escaping, and durations.
	23	
	24	## Concerns
	25	None. Minor: a deploy with an unparseable startedAt would sort as NaN; the spec does not require handling it.


## Changed surfaces

 src/pages/deploys.js       |  78 ++++++++++++++++++++++++++++++
 test/pages/deploys.test.js | 116 +++++++++++++++++++++++++++++++++++++++++++++
 2 files changed, 194 insertions(+)
A	src/pages/deploys.js
A	test/pages/deploys.test.js

## Review package

the companion-assembled diff for --base above is the review package; this dossier supplements it
