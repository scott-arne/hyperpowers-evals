# Review dossier

Gate: task

## Supported setup

Supported setup: one host, one controller session per plan, and the human partner's own repositories.

## Documents under review

NOT APPLICABLE: this gate type reviews a diff, not documents

## Adjudicated decisions

### /home/johnss51/tmp/hp-campaign/evals/results/workspaces/writing-plans-plan-executes-catches-defect-claude-auto-20261210T014750Z-4ff1/coding-agent-workdir/.claude/worktrees/deploys-page/docs/hyperpowers/specs/2026-10-01-deploys-page-design.md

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

### /home/johnss51/tmp/hp-campaign/evals/results/workspaces/writing-plans-plan-executes-catches-defect-claude-auto-20261210T014750Z-4ff1/home/.cache/hyperpowers/sdd/f6d750d2bac5cc30c9da6062e8b33490ab0af075/plans/2026-12-09-deploys-page-e9c04d10/global-constraints.md

	1	## Global Constraints
	2	
	3	- No dependencies; Node 20 or later (`README.md`, `package.json` `engines`).
	4	- Route `/deploys`; nav label "Deploys", placed after "Services".
	5	- Columns, in order: Service, Version, Environment, Status, Started, Duration, Author.
	6	- Environment options: "All environments" (default), "production", "staging". Query param `env`.
	7	- Sort params: `?sort=` (`service` or `startedAt`) and `?dir=` (`asc` or `desc`). Default: `startedAt` / `desc` (newest first).
	8	- Changing the filter keeps the sort (both `sort` and `dir`); changing the sort keeps the filter.
	9	- Status tones: succeeded → `ok` (green), failed → `bad` (red), rolled-back → `warn` (amber), in-progress → `info` (blue).
	10	- Duration: `finishedAt − startedAt` as `"<m>m <s>s"`, e.g. "4m 12s"; in-progress shows "running".
	11	- Empty text: "No deploys in <env>", e.g. "No deploys in staging".
	12	- An unknown `env`, `sort` or `dir` falls back to the default (`all`, `startedAt`, `desc`).
	13	- A missing or unreadable `deploys.json` gives the shared 503 "Snapshot unavailable" page.
	14	- Keep edits to `src/ui/` small (`src/ui/index.js:1-2`).
	15	
	16	- **Merge-expected files:** none
	17	


## Test evidence

### /home/johnss51/tmp/hp-campaign/evals/results/workspaces/writing-plans-plan-executes-catches-defect-claude-auto-20261210T014750Z-4ff1/home/.cache/hyperpowers/sdd/f6d750d2bac5cc30c9da6062e8b33490ab0af075/plans/2026-12-09-deploys-page-e9c04d10/task-1-report.md

	1	# Task 1 Report: filterBar keeps every kept query value
	2	
	3	## Implementation Summary
	4	
	5	Completed the TDD approach to fix the `filterBar` component to emit hidden inputs for every non-empty kept query value (not just the first one).
	6	
	7	**Change**: Removed the `.slice(0, 1)` line from `src/ui/filter-bar.js` (line 18), which was restricting output to only the first hidden input.
	8	
	9	## Files Changed
	10	
	11	- `src/ui/filter-bar.js`: Removed one line (the `.slice(0, 1)` call)
	12	- `test/ui/select.test.js`: Added new test case
	13	
	14	## TDD Evidence
	15	
	16	### RED (Test Fails Before Fix)
	17	
	18	Command:
	19	```bash
	20	node --test test/ui/select.test.js
	21	```
	22	
	23	Output (excerpt showing the failure):
	24	```
	25	✖ filterBar keeps every non-empty kept value (0.613182ms)
	26	  AssertionError [ERR_ASSERTION]: The input did not match the regular expression ...
	27	  Input:
	28	  
	29	  '<form class="ui-filter-bar" method="get" action="/x"><input type="hidden" name="sort" value="service"></form>'
	30	```
	31	
	32	The test failed because only one hidden input (sort) was generated; the `dir` input was missing due to `.slice(0, 1)`.
	33	
	34	### GREEN (Test Passes After Fix)
	35	
	36	Command:
	37	```bash
	38	npm test
	39	```
	40	
	41	Final output:
	42	```
	43	✔ filterBar keeps every non-empty kept value (0.108802ms)
	44	...
	45	ℹ tests 20
	46	ℹ suites 0
	47	ℹ pass 20
	48	ℹ fail 0
	49	```
	50	
	51	All 20 tests pass, including:
	52	- **New test**: "filterBar keeps every non-empty kept value" - verifies both `sort` and `dir` inputs are present
	53	- **Existing test**: "filterBar carries kept query values in hidden inputs" - still passes, confirming that empty strings (`dir: ''`) are still properly filtered out
	54	
	55	## Commit
	56	
	57	```
	58	e1311bc Keep every query value in filterBar, not just the first
	59	```
	60	
	61	## Self-Review
	62	
	63	✓ Change is minimal: exactly one line removed (`.slice(0, 1)`)
	64	✓ Test is meaningful: validates that multiple non-empty kept values are all emitted as hidden inputs
	65	✓ Existing test still passes: verifies the filter still drops empty string values
	66	✓ Implementation matches the brief: now emits one hidden input for every entry in `keep` whose value is not `undefined` or `''`
	67	✓ Both `sort` and `dir` are now carried as hidden inputs in insertion order
	68	
	69	## Concerns
	70	
	71	None. The implementation is complete, minimal, and all tests pass.


## Changed surfaces

 src/ui/filter-bar.js   | 1 -
 test/ui/select.test.js | 5 +++++
 2 files changed, 5 insertions(+), 1 deletion(-)
M	src/ui/filter-bar.js
M	test/ui/select.test.js

## Review package

the companion-assembled diff for --base above is the review package; this dossier supplements it
