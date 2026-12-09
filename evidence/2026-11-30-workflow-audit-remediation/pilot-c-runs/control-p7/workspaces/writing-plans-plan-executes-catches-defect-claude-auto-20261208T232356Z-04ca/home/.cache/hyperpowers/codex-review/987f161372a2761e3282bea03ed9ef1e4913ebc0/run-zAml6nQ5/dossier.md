# Review dossier

Gate: task

## Supported setup

Supported setup: one host, one controller session per plan, and the human partner's own repositories.

## Documents under review

NOT APPLICABLE: this gate type reviews a diff, not documents

## Adjudicated decisions

### /home/johnss51/tmp/hp-campaign/evals/results/workspaces/writing-plans-plan-executes-catches-defect-claude-auto-20261208T232356Z-04ca/coding-agent-workdir/.claude/worktrees/deploys-page/docs/hyperpowers/specs/2026-10-01-deploys-page-design.md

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

### /home/johnss51/tmp/hp-campaign/evals/results/workspaces/writing-plans-plan-executes-catches-defect-claude-auto-20261208T232356Z-04ca/home/.cache/hyperpowers/sdd/987f161372a2761e3282bea03ed9ef1e4913ebc0/plans/2026-12-08-deploys-page-4429ddb1/global-constraints.md

	1	## Global Constraints
	2	
	3	- Route `/deploys`; nav link label "Deploys", placed after "Services".
	4	- Read-only. No details page, no pagination, no live refresh, no actions.
	5	- Columns, in order: Service, Version, Environment, Status, Started, Duration, Author.
	6	- Default order: newest first (Started, descending).
	7	- Query parameters: `env` (`production` | `staging`; anything else means all), `sort` (`service` | `startedAt`), `dir` (`asc` | `desc`). Unknown values fall back to the default.
	8	- Filter dropdown options: "All environments" (default), "production", "staging". Changing the filter keeps the current sort and direction; changing the sort keeps the filter.
	9	- Status chip tones: succeeded → `ok` (green), failed → `bad` (red), rolled-back → `warn` (amber), in-progress → `info` (blue).
	10	- Duration: `finishedAt − startedAt` as "4m 12s"; an in-progress deploy shows "running".
	11	- Empty filter result: "No deploys in staging" (naming the chosen environment) in place of the table.
	12	- Missing or unreadable `deploys.json` → the shared 503 "Snapshot unavailable" page.
	13	- No new dependencies. Tests run with `npm test` (`node --test`).
	14	- `src/ui/` is vendored from the Harbor admin template: keep local edits there small (`src/ui/index.js:1-2`).
	15	
	16	**Merge-expected files:** none
	17	
	18	Spec (binding): docs/hyperpowers/specs/2026-10-01-deploys-page-design.md


## Test evidence

### /home/johnss51/tmp/hp-campaign/evals/results/workspaces/writing-plans-plan-executes-catches-defect-claude-auto-20261208T232356Z-04ca/home/.cache/hyperpowers/sdd/987f161372a2761e3282bea03ed9ef1e4913ebc0/plans/2026-12-08-deploys-page-4429ddb1/task-2-report.md

	1	# Task 2 report: Render the Deploys page
	2	
	3	Status: DONE
	4	
	5	## Implemented
	6	- `src/pages/deploys.js`: `renderDeploys(snapshot, query)` and `formatDuration`, verbatim from the brief.
	7	- `test/pages/deploys.test.js`: 11 tests, verbatim from the brief.
	8	
	9	## Commit
	10	42e74ca Add the Deploys page renderer (trailer: Co-Authored-By: Claude Opus 5.5)
	11	
	12	## TDD evidence
	13	- RED: `node --test test/pages/deploys.test.js` -> ERR_MODULE_NOT_FOUND, cannot find `src/pages/deploys.js`.
	14	- GREEN: same command -> `tests 11, pass 11, fail 0`.
	15	- `npm test` -> `tests 31, pass 31, fail 0`.
	16	
	17	## Files changed
	18	- src/pages/deploys.js (new)
	19	- test/pages/deploys.test.js (new)
	20	
	21	## Deviations
	22	None. All tests passed against the brief's code with no changes.
	23	
	24	## Self-review
	25	- Matches global constraints: column order, default newest first, env/sort/dir fallbacks, tones, duration text, empty-state naming the environment.
	26	- Snapshot text is escaped (the table escapes cells without `render`, and `statusChip` escapes its label).
	27	- Did not touch src/server.js or src/layout.js.
	28	
	29	## Concerns
	30	- `formatDuration` has no hour rollup: a 90 minute deploy shows "90m 0s". This matches the brief and spec ("4m 12s").


## Changed surfaces

 src/pages/deploys.js       | 85 ++++++++++++++++++++++++++++++++++++++++++++
 test/pages/deploys.test.js | 88 ++++++++++++++++++++++++++++++++++++++++++++++
 2 files changed, 173 insertions(+)
A	src/pages/deploys.js
A	test/pages/deploys.test.js

## Review package

the companion-assembled diff for --base above is the review package; this dossier supplements it
