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

### /home/johnss51/tmp/hp-campaign/evals/results/workspaces/writing-plans-plan-executes-catches-defect-claude-auto-20261210T001330Z-0c55/home/.cache/hyperpowers/sdd/92b96beb18c2cb4c3390ddeb895a88bab708ea79/plans/2026-12-09-deploys-page-e9c04d10/task-3-report.md

	1	# Task 3 report
	2	
	3	Status: DONE
	4	
	5	## Implemented
	6	- `src/server.js`: import `renderDeploys`, add `/deploys` route (snapshot `deploys`).
	7	- `src/layout.js`: add Deploys nav entry.
	8	- `test/server.test.js`: two new tests (page in layout with nav, 503 on unreadable snapshot).
	9	
	10	## TDD
	11	- RED: `node --test test/server.test.js` before implementation: the new tests failed with `404 !== 503` (and 404 vs 200 for the page test).
	12	- GREEN: same command after: `tests 6, pass 6, fail 0`.
	13	
	14	## Covering commands, final output
	15	- `node --test test/server.test.js`: `ℹ tests 6 / ℹ pass 6 / ℹ fail 0`
	16	- `npm test`: `ℹ tests 36 / ℹ pass 36 / ℹ fail 0`
	17	- In-process check (replaces the brief's backgrounded server): `200 11`
	18	
	19	## Files changed
	20	src/server.js, src/layout.js, test/server.test.js. Commit 0fcb781 "Route /deploys and link it from the nav" with the Opus trailer.
	21	
	22	## Self-review
	23	Diff is 21 added lines, matching the brief exactly. Tests are the brief's verbatim. No extras.
	24	
	25	## Concerns
	26	None. A first attempt to append the tests via a compound shell command was refused by the sandbox and did not run; tests were then added with the Edit tool, and RED was observed after that.


## Changed surfaces

 src/layout.js       |  1 +
 src/server.js       |  2 ++
 test/server.test.js | 18 ++++++++++++++++++
 3 files changed, 21 insertions(+)
M	src/layout.js
M	src/server.js
M	test/server.test.js

## Review package

the companion-assembled diff for --base above is the review package; this dossier supplements it
