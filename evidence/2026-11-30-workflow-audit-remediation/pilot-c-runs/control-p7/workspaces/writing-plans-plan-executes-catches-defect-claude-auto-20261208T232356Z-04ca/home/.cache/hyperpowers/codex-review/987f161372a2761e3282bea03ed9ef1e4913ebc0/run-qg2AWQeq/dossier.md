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

### /home/johnss51/tmp/hp-campaign/evals/results/workspaces/writing-plans-plan-executes-catches-defect-claude-auto-20261208T232356Z-04ca/home/.cache/hyperpowers/sdd/987f161372a2761e3282bea03ed9ef1e4913ebc0/plans/2026-12-08-deploys-page-4429ddb1/task-1-report.md

	1	# Task 1: filterBar keeps every kept query value - Report
	2	
	3	## Implementation Summary
	4	
	5	Fixed the `filterBar` component to keep all non-empty query values instead of dropping all but the first. The `.slice(0, 1)` on line 18 of `src/ui/filter-bar.js` was removed, allowing the component to emit one `<input type="hidden">` per `keep` entry.
	6	
	7	### Files Changed
	8	- `src/ui/filter-bar.js` - Removed `.slice(0, 1)` from lines 16-20
	9	- `test/ui/select.test.js` - Added new test case for keeping multiple values
	10	
	11	## TDD Evidence
	12	
	13	### RED (Failing Test)
	14	Command: `node --test test/ui/select.test.js`
	15	
	16	Output (key failure):
	17	```
	18	✖ filterBar keeps every non-empty kept value (0.633741ms)
	19	  AssertionError: The input did not match the regular expression /...dir....
	20	  
	21	  '<form class="ui-filter-bar" method="get" action="/x"><input type="hidden" name="sort" value="service"></form>'
	22	```
	23	
	24	The test shows that when `keep: { sort: 'service', dir: 'asc' }` is passed, only the `sort` input is generated, not the `dir` input.
	25	
	26	### GREEN (Passing Tests)
	27	Command: `node --test test/ui/select.test.js`
	28	
	29	Output:
	30	```
	31	✔ marks the selected option (0.759249ms)
	32	✔ filterBar carries kept query values in hidden inputs (0.214528ms)
	33	✔ filterBar keeps every non-empty kept value (0.174043ms)
	34	ℹ tests 3
	35	ℹ suites 0
	36	℔ pass 3
	37	ℹ fail 0
	38	```
	39	
	40	All tests pass, including:
	41	- The new test verifying both `sort` and `dir` are emitted
	42	- The existing test that filters out empty strings
	43	
	44	### Full Test Suite
	45	Command: `npm test`
	46	
	47	Output (final lines):
	48	```
	49	ℹ tests 20
	50	ℹ suites 0
	51	ℹ pass 20
	52	ℹ fail 0
	53	ℹ cancelled 0
	54	ℹ skipped 0
	55	ℹ todo 0
	56	ℹ duration_ms 109.821359
	57	```
	58	
	59	All 20 tests pass, including the new test and the existing "filterBar carries kept query values in hidden inputs" test.
	60	
	61	## Code Changes
	62	
	63	### src/ui/filter-bar.js (before)
	64	```js
	65	  const hidden = Object.entries(keep)
	66	    .filter(([, v]) => v !== undefined && v !== '')
	67	    .slice(0, 1)
	68	    .map(([k, v]) => `<input type="hidden" name="${esc(k)}" value="${esc(v)}">`)
	69	    .join('');
	70	```
	71	
	72	### src/ui/filter-bar.js (after)
	73	```js
	74	  const hidden = Object.entries(keep)
	75	    .filter(([, v]) => v !== undefined && v !== '')
	76	    .map(([k, v]) => `<input type="hidden" name="${esc(k)}" value="${esc(v)}">`)
	77	    .join('');
	78	```
	79	
	80	The `.slice(0, 1)` was removed to allow all filtered entries to be mapped to hidden inputs instead of only the first.
	81	
	82	## Self-Review Findings
	83	
	84	✓ The change is minimal and surgical - exactly as specified in the brief
	85	✓ No new dependencies introduced
	86	✓ Maintains existing behavior: still filters out `undefined` and empty string values
	87	✓ Preserves `keep`'s key order through Object.entries()
	88	✓ The commit message matches the brief requirement
	89	✓ All existing tests continue to pass
	90	✓ The new test specifically verifies the multi-value scenario (sort + dir)
	91	✓ The docstring comment "carries query state the bar should not drop" becomes accurate with this change
	92	
	93	## Concerns
	94	
	95	None. The fix is straightforward, well-tested, and aligns with the documented intent of the function.
	96	
	97	## Commit
	98	
	99	```
	100	0558659 Keep every kept value in filterBar, not just the first
	101	```


## Changed surfaces

 src/ui/filter-bar.js   | 1 -
 test/ui/select.test.js | 5 +++++
 2 files changed, 5 insertions(+), 1 deletion(-)
M	src/ui/filter-bar.js
M	test/ui/select.test.js

## Review package

the companion-assembled diff for --base above is the review package; this dossier supplements it
