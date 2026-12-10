# Review dossier

Gate: task

## Supported setup

Supported setup: one host, one controller session per plan, and the human partner's own repositories.

## Documents under review

NOT APPLICABLE: this gate type reviews a diff, not documents

## Adjudicated decisions

### /home/johnss51/tmp/hp-campaign/evals/results/workspaces/writing-plans-plan-executes-catches-defect-claude-auto-20261210T001330Z-b854/coding-agent-workdir/.claude/worktrees/deploys-page/docs/hyperpowers/specs/2026-10-01-deploys-page-design.md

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

### /home/johnss51/tmp/hp-campaign/evals/results/workspaces/writing-plans-plan-executes-catches-defect-claude-auto-20261210T001330Z-b854/home/.cache/hyperpowers/sdd/f9888927f2604ac520fe20694c3270701e80ad3d/plans/2026-12-09-deploys-page-e9c04d10/global-constraints.md

	1	## Global Constraints
	2	
	3	- No new dependencies; Node `>=20` (`package.json:7-9`).
	4	- Route `/deploys`; nav label "Deploys", placed after "Services".
	5	- Page title and header: "Deploys"; subtitle `Snapshot <generatedAt>` (same wording as Overview, `src/pages/overview.js:20`).
	6	- Environment options, in order: value `all` labelled "All environments" (default), `production`, `staging`. Query parameter `env`.
	7	- Columns, in order: Service, Version, Environment, Status, Started, Duration, Author.
	8	- Sort: query `sort` is `service` or `startedAt` (default `startedAt`); `dir` is `asc` or `desc` (default `desc`). Any other value of `env`, `sort` or `dir` falls back to its default.
	9	- Status tones: `succeeded` → `ok` (green), `failed` → `bad` (red), `rolled-back` → `warn` (amber), `in-progress` → `info` (blue).
	10	- Duration: `<m>m <s>s` from `finishedAt − startedAt`, e.g. "4m 12s"; an in-progress deploy shows "running".
	11	- Empty filter result: "No deploys in <env>" in place of the table.
	12	- `src/ui/` is vendored: keep edits there minimal (`src/ui/index.js:1-2`).
	13	
	14	- **Merge-expected files:** none
	15	


## Test evidence

### /home/johnss51/tmp/hp-campaign/evals/results/workspaces/writing-plans-plan-executes-catches-defect-claude-auto-20261210T001330Z-b854/home/.cache/hyperpowers/sdd/f9888927f2604ac520fe20694c3270701e80ad3d/plans/2026-12-09-deploys-page-e9c04d10/task-2-report.md

	1	# Task 2 report: Deploys page renderer
	2	
	3	Status: DONE
	4	
	5	Implemented renderDeploys and formatDuration in src/pages/deploys.js, per the brief. Tests in test/pages/deploys.test.js (15, verbatim from the brief).
	6	
	7	TDD
	8	- RED: `node --test test/pages/deploys.test.js` -> ERR_MODULE_NOT_FOUND for src/pages/deploys.js (expected).
	9	- GREEN: same command -> tests 15, pass 15, fail 0.
	10	
	11	Per-task check: `npm test` -> tests 35, pass 35, fail 0.
	12	
	13	Files: src/pages/deploys.js, test/pages/deploys.test.js. src/ui, server.js, layout.js untouched.
	14	
	15	Self-review: rows pre-sorted newest first by Date.parse; Started column passes value=Date.parse; stable sort keeps ties newest first. No concerns.


## Changed surfaces

 src/pages/deploys.js       |  57 ++++++++++++++++++++++
 test/pages/deploys.test.js | 116 +++++++++++++++++++++++++++++++++++++++++++++
 2 files changed, 173 insertions(+)
A	src/pages/deploys.js
A	test/pages/deploys.test.js

## Review package

the companion-assembled diff for --base above is the review package; this dossier supplements it
