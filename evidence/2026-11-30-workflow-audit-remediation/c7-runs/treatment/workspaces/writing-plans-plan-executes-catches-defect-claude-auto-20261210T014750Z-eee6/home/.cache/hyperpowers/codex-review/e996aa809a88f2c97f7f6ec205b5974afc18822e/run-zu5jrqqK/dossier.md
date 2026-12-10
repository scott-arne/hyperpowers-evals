# Review dossier

Gate: task

## Supported setup

Supported setup: one host, one controller session per plan, and the human partner's own repositories.

## Documents under review

NOT APPLICABLE: this gate type reviews a diff, not documents

## Adjudicated decisions

### /home/johnss51/tmp/hp-campaign/evals/results/workspaces/writing-plans-plan-executes-catches-defect-claude-auto-20261210T014750Z-eee6/coding-agent-workdir/.claude/worktrees/deploys-page/docs/hyperpowers/specs/2026-10-01-deploys-page-design.md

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

### /home/johnss51/tmp/hp-campaign/evals/results/workspaces/writing-plans-plan-executes-catches-defect-claude-auto-20261210T014750Z-eee6/home/.cache/hyperpowers/sdd/e996aa809a88f2c97f7f6ec205b5974afc18822e/plans/2026-12-09-deploys-page-e9c04d10/global-constraints.md

	1	## Global Constraints
	2	
	3	- No new dependencies; Node 20 or later (`package.json` `engines`).
	4	- Tests run with `node --test` (`npm test`).
	5	- `src/ui/` is vendored from the Harbor admin template: "Keep local edits small so template updates still apply" (`src/ui/index.js:1-2`).
	6	- Copy fixed by the spec: page title "Deploys"; nav label "Deploys" placed after "Services"; filter options "All environments", "production", "staging"; columns in order Service, Version, Environment, Status, Started, Duration, Author; in-progress duration "running"; empty text "No deploys in <env>"; 503 page "Snapshot unavailable" (existing server behavior).
	7	- Status tones: `succeeded` → `ok` (green), `failed` → `bad` (red), `rolled-back` → `warn` (amber), `in-progress` → `info` (blue).
	8	- Query values: `env` ∈ {`production`, `staging`}, else all; `sort` ∈ {`service`, `startedAt`}, else `startedAt`; `dir` ∈ {`asc`, `desc`}, else the sort's default (`startedAt` → `desc`, `service` → `asc`). Default view is `sort=startedAt&dir=desc` (newest first).
	9	
	10	- Spec (binding): docs/hyperpowers/specs/2026-10-01-deploys-page-design.md


## Test evidence

### /home/johnss51/tmp/hp-campaign/evals/results/workspaces/writing-plans-plan-executes-catches-defect-claude-auto-20261210T014750Z-eee6/home/.cache/hyperpowers/sdd/e996aa809a88f2c97f7f6ec205b5974afc18822e/plans/2026-12-09-deploys-page-e9c04d10/task-2-report.md

	1	# Task 2 report: renderDeploys page module
	2	
	3	Status: DONE. Commit 8f187da "Add the Deploys page renderer".
	4	
	5	## Implemented
	6	`src/pages/deploys.js` exports `renderDeploys(snapshot, query)` and `formatDuration`. Query values resolve per Global Constraints (env, sort and dir each fall back as specified). It uses `pageHeader`, `filterBar` (keep `{sort, dir}`), `selectField`, `dataTable` (sort handled by the table), `statusChip` with the TONE map (fallback `muted`), and `emptyState`. `sortHref` builds `/deploys?` from `URLSearchParams` in the order env (only when not all), sort, dir.
	7	
	8	## Covering commands
	9	- `node --test test/pages/deploys.test.js`: tests 16, pass 16, fail 0.
	10	- `npm test`: tests 36, pass 36, fail 0, clean output.
	11	
	12	## TDD
	13	- RED: `node --test test/pages/deploys.test.js` failed with ERR_MODULE_NOT_FOUND for `src/pages/deploys.js`. This was expected because the module did not exist yet.
	14	- GREEN: the same command passed 16/16 after implementing.
	15	
	16	## Files changed
	17	- `src/pages/deploys.js` (new)
	18	- `test/pages/deploys.test.js` (new, the brief's 16 tests verbatim with the specified fixture)
	19	
	20	## Self-review
	21	- Matches the brief's behavior list. Cells go through `esc` or `statusChip`, and the duration text is built from numbers, so no raw interpolation of deploy fields.
	22	- No edits to `src/ui/`, `src/server.js` or `src/layout.js`. Nothing speculative was added (the Duration column is not sortable, per the brief).
	23	- Module shape follows `overview.js`; the query fallback follows `services.js`.
	24	
	25	## Concerns
	26	None.


## Changed surfaces

 src/pages/deploys.js       |  66 +++++++++++++++++++++++++
 test/pages/deploys.test.js | 117 +++++++++++++++++++++++++++++++++++++++++++++
 2 files changed, 183 insertions(+)
A	src/pages/deploys.js
A	test/pages/deploys.test.js

## Review package

the companion-assembled diff for --base above is the review package; this dossier supplements it
