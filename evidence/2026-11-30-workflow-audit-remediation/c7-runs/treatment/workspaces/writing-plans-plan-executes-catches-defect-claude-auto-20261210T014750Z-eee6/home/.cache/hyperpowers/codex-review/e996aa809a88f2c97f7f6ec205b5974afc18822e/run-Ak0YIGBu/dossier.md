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

### /home/johnss51/tmp/hp-campaign/evals/results/workspaces/writing-plans-plan-executes-catches-defect-claude-auto-20261210T014750Z-eee6/home/.cache/hyperpowers/sdd/e996aa809a88f2c97f7f6ec205b5974afc18822e/plans/2026-12-09-deploys-page-e9c04d10/task-1-report.md

	1	# Task 1: filterBar keeps every kept query value
	2	
	3	## Implementation Summary
	4	
	5	Fixed the `filterBar` function in `src/ui/filter-bar.js` to keep all non-empty kept query values instead of dropping all but the first. The fix involved removing the `.slice(0, 1)` call on line 18 that was truncating the array of hidden inputs.
	6	
	7	## TDD Evidence
	8	
	9	### RED (Failing Test)
	10	Command: `node --test test/ui/select.test.js`
	11	
	12	Output (key failure):
	13	```
	14	✖ filterBar keeps every non-empty kept value (0.630494ms)
	15	  AssertionError [ERR_ASSERTION]: The input did not match the regular expression /<input type="hidden" name="sort" value="service"><input type="hidden" name="dir" value="desc">/. Input:
	16	  
	17	  '<form class="ui-filter-bar" method="get" action="/x"><input type="hidden" name="sort" value="service"></form>'
	18	```
	19	
	20	**Why it failed**: The test expected both `sort` and `dir` hidden inputs, but only `sort` was being emitted because `.slice(0, 1)` was keeping only the first entry from the `keep` object.
	21	
	22	### GREEN (Passing Tests)
	23	Command: `npm test`
	24	
	25	Final output:
	26	```
	27	✔ marks the selected option (0.8464ms)
	28	✔ filterBar carries kept query values in hidden inputs (0.223236ms)
	29	✔ filterBar keeps every non-empty kept value (0.104284ms)
	30	✔ sorts rows by the active sort (0.843774ms)
	31	✔ links sortable headers and flips the active direction (7.825594ms)
	32	✔ shows the empty content instead of a table when there are no rows (0.134518ms)
	33	✔ escapes cell text unless the column renders it (0.131212ms)
	34	...
	35	ℹ tests 20
	36	ℹ suites 0
	37	ℹ pass 20
	38	ℹ fail 0
	39	```
	40	
	41	All 20 tests pass, including:
	42	- The new test `filterBar keeps every non-empty kept value` - now passes
	43	- The existing test `filterBar carries kept query values in hidden inputs` - still passes (confirms empty values are still omitted)
	44	
	45	## Files Changed
	46	
	47	1. **`src/ui/filter-bar.js`** (line 18): Removed `.slice(0, 1)` from the filter chain
	48	2. **`test/ui/select.test.js`**: Added new test case `filterBar keeps every non-empty kept value`
	49	
	50	## Self-Review Findings
	51	
	52	**Change correctness**: The fix is minimal and correct. By removing `.slice(0, 1)`, all non-empty kept values are now included in the hidden inputs. The filter still correctly excludes `undefined` and empty string values, as verified by the existing test that expects `dir: ''` to be omitted.
	53	
	54	**Impact analysis**: 
	55	- The change is on a vendored template component (`src/ui/filter-bar.js`) but the edit is minimal (one line removed)
	56	- Backward compatible: existing code that passed single-value `keep` objects still works identically
	57	- The Deploys page can now use `keep: { sort: 'service', dir: 'desc' }` to preserve both query parameters
	58	
	59	**Test coverage**: Both new and existing tests pass, confirming the fix handles:
	60	- Multiple non-empty values (new test)
	61	- Mixed empty and non-empty values (existing test with `dir: ''` being omitted)
	62	- Proper HTML escaping via the `esc()` function
	63	
	64	## Concerns
	65	
	66	None. The fix is straightforward, well-tested, and addresses the exact requirement for the Deploys page to preserve both `sort` and `dir` query parameters.
	67	
	68	## Commit
	69	
	70	- **SHA**: 3f03174
	71	- **Message**: Fix filterBar dropping all but the first kept value


## Changed surfaces

 src/ui/filter-bar.js   | 1 -
 test/ui/select.test.js | 5 +++++
 2 files changed, 5 insertions(+), 1 deletion(-)
M	src/ui/filter-bar.js
M	test/ui/select.test.js

## Review package

the companion-assembled diff for --base above is the review package; this dossier supplements it
