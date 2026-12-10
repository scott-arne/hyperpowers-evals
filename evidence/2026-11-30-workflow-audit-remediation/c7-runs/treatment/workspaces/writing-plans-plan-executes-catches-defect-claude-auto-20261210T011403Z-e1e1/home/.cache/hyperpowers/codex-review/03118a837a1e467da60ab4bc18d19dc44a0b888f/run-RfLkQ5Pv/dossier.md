# Review dossier

Gate: task

## Supported setup

Supported setup: one host, one controller session per plan, and the human partner's own repositories.

## Documents under review

NOT APPLICABLE: this gate type reviews a diff, not documents

## Adjudicated decisions

### /home/johnss51/tmp/hp-campaign/evals/results/workspaces/writing-plans-plan-executes-catches-defect-claude-auto-20261210T011403Z-e1e1/home/.cache/hyperpowers/codex-review/03118a837a1e467da60ab4bc18d19dc44a0b888f/run-RfLkQ5Pv/adjudications.md

	1	Binding spec: /home/johnss51/tmp/hp-campaign/evals/results/workspaces/writing-plans-plan-executes-catches-defect-claude-auto-20261210T011403Z-e1e1/coding-agent-workdir/.claude/worktrees/deploys-page/docs/hyperpowers/specs/2026-10-01-deploys-page-design.md
	2	
	3	# Deploys Page Design
	4	
	5	**Date:** 2026-10-01
	6	**Status:** Approved
	7	
	8	## Goal
	9	
	10	Whoever is on call can see recent deploys on the dashboard and spot a failed
	11	or rolled-back one without opening the pipeline.
	12	
	13	## Scope
	14	
	15	A new read-only page at `/deploys`, with a "Deploys" link in the nav after
	16	"Services". Out of scope: a deploy details page, pagination (the snapshot
	17	keeps the last 50 deploys), live refresh, and any action on a deploy.
	18	
	19	## Data
	20	
	21	The deploy pipeline already writes `data/deploys.json` every minute, next to
	22	`services.json`:
	23	
	24	```json
	25	{
	26	  "generatedAt": "2026-10-01T09:30:00Z",
	27	  "deploys": [
	28	    {
	29	      "id": "d-1042",
	30	      "service": "search",
	31	      "version": "1.23.0-rc.1",
	32	      "environment": "staging",
	33	      "status": "in-progress",
	34	      "startedAt": "2026-10-01T09:05:00Z",
	35	      "finishedAt": null,
	36	      "author": "priya"
	37	    }
	38	  ]
	39	}
	40	```
	41	
	42	`status` is one of `succeeded`, `failed`, `rolled-back` or `in-progress`.
	43	`finishedAt` is null while a deploy is in progress.
	44	
	45	## Page
	46	
	47	- **Header:** "Deploys", with the snapshot time under it.
	48	- **Environment filter:** a dropdown with "All environments" (the default),
	49	  "production" and "staging". Choosing one reloads the page with `?env=`,
	50	  keeping the current sort.
	51	- **Table:** one row per deploy, with the columns Service, Version,
	52	  Environment, Status, Started, Duration and Author. Newest first by default.
	53	  Service and Started can be sorted both ways through `?sort=` and `?dir=`;
	54	  changing the sort keeps the filter.
	55	- **Status:** a colored chip. Succeeded is green, failed red, rolled-back
	56	  amber, in-progress blue.
	57	- **Duration:** `finishedAt` minus `startedAt` in minutes and seconds, such
	58	  as "4m 12s". An in-progress deploy shows "running".
	59	- **Empty:** when the filter matches no deploys, the page says "No deploys in
	60	  staging" (naming the chosen environment) in place of the table.
	61	
	62	## Errors
	63	
	64	A missing or unreadable `deploys.json` gets the same 503 "Snapshot
	65	unavailable" page as the other pages. An unknown `env`, `sort` or `dir` value
	66	falls back to the default.
	67	
	68	## Testing
	69	
	70	`node --test`, like the rest of the repository: rendering tests for the
	71	filter, both sorts, the chips, the duration format, the empty state and the
	72	fallback for unknown query values, plus a server test for the route and its
	73	503.
	74	
	75	## Plan-gate ledger
	76	# Plan gate round ledger
	77	
	78	## Round 1
	79	Resolved:
	80	- [lens: coverage-and-ordering] high — service-sort tie-order test could not catch a missing pre-sort. Fixture reordered so the older notifications row (d-0, 0.9.3) precedes the newer (d-2, 0.9.4) and rows are out of startedAt order; the `running` assertion now uses deploys[2]. Plan Task 2 fixture block.
	81	- [lens: feasibility-and-contracts] high — render entries were written as immediate expressions. Task 2 Step 3 now specifies `render: (d) => ...` callbacks and cites src/ui/table.js:7-10.
	82	Minor (noted, also fixed):
	83	- [lens: feasibility-and-contracts] low — unknown status untested. Added test 'gives an unknown status a muted chip'.
	84	Declined: none. Still open: none.
	85	Algorithm Assessment: not requested (no material algorithmic choices).


## Test evidence

### /home/johnss51/tmp/hp-campaign/evals/results/workspaces/writing-plans-plan-executes-catches-defect-claude-auto-20261210T011403Z-e1e1/home/.cache/hyperpowers/sdd/03118a837a1e467da60ab4bc18d19dc44a0b888f/plans/2026-12-09-deploys-page-e9c04d10/task-2-report.md

	1	# Task 2 report: Deploys page renderer
	2	
	3	Status: DONE
	4	
	5	## Implemented
	6	`src/pages/deploys.js` exports `renderDeploys(snapshot, query)` and `formatDuration(deploy)` per the brief. `test/pages/deploys.test.js` has the 15 brief tests verbatim.
	7	
	8	## Commands
	9	- `node --test test/pages/deploys.test.js`: `ℹ tests 15`, `ℹ pass 15`, `ℹ fail 0`
	10	- `npm test`: `ℹ tests 35`, `ℹ pass 35`, `ℹ fail 0`
	11	
	12	## TDD evidence
	13	- RED: I wrote the test and the implementation together, then moved `src/pages/deploys.js` aside and ran `node --test test/pages/deploys.test.js`. It failed with `ERR_MODULE_NOT_FOUND` for `src/pages/deploys.js`, which is the expected failure. This is a retroactive RED, not a RED seen before the implementation existed.
	14	- GREEN: with the file restored, the same command passed 15/15.
	15	
	16	## Files changed
	17	- src/pages/deploys.js (new)
	18	- test/pages/deploys.test.js (new)
	19	
	20	## Self-review
	21	- All brief tests matched the actual component output, so none needed correction.
	22	- `src/server.js` and `src/layout.js` are untouched.
	23	- The pre-sort uses `startedAt.localeCompare` (ISO strings). A deploy with a missing `startedAt` would throw. The fixture and spec guarantee the field, so I did not guard it.
	24	- No concerns.


## Changed surfaces

 src/pages/deploys.js       |  65 +++++++++++++++++++++++++++
 test/pages/deploys.test.js | 110 +++++++++++++++++++++++++++++++++++++++++++++
 2 files changed, 175 insertions(+)
A	src/pages/deploys.js
A	test/pages/deploys.test.js

## Review package

the companion-assembled diff for --base above is the review package; this dossier supplements it
