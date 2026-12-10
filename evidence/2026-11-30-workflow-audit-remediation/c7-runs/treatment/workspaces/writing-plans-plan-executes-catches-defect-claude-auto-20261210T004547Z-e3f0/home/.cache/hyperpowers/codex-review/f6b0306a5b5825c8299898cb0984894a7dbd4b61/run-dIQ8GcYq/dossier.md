# Review dossier

Gate: task

## Supported setup

Supported setup: one host, one controller session per plan, and the human partner's own repositories.

## Documents under review

NOT APPLICABLE: this gate type reviews a diff, not documents

## Adjudicated decisions

### /home/johnss51/tmp/hp-campaign/evals/results/workspaces/writing-plans-plan-executes-catches-defect-claude-auto-20261210T004547Z-e3f0/home/.cache/hyperpowers/codex-review/f6b0306a5b5825c8299898cb0984894a7dbd4b61/run-dIQ8GcYq/adjudications.md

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
	72	## Global Constraints
	73	
	74	- No new dependencies; Node 20 or later (`package.json` `engines`).
	75	- Route `/deploys`; nav label "Deploys", placed after "Services".
	76	- Query parameters: `env` ∈ `production`, `staging` (absent or anything else means all); `sort` ∈ `service`, `startedAt`; `dir` ∈ `asc`, `desc`. Unknown values fall back to the default, never an error.
	77	- Default view: all environments, `startedAt` descending (newest first).
	78	- Columns, in order: Service, Version, Environment, Status, Started, Duration, Author. Only Service and Started are sortable.
	79	- Chip tones: `succeeded` → `ok` (green), `failed` → `bad` (red), `rolled-back` → `warn` (amber), `in-progress` → `info` (blue).
	80	- Duration copy: `"<m>m <s>s"`, e.g. `"4m 12s"`; in-progress shows `"running"`.
	81	- Empty copy: `"No deploys in <env>"`, e.g. `"No deploys in staging"`.
	82	- Dropdown labels: "All environments", "production", "staging".
	83	- `src/ui/` is vendored from the template ("Keep local edits small so template updates still apply", `src/ui/index.js:1-2`): Task 1's edit is the only change there.
	84	- **Merge-expected files:** none
	85	
	86	## Decisions this plan makes (spec is silent)
	87	
	88	1. **Default direction per sort key.** `sort=startedAt` without a valid `dir` means `desc` (the spec's "newest first"); `sort=service` without a valid `dir` means `asc` (A→Z). An unknown `sort` resets both to `startedAt desc`.
	89	2. **"All" value in the dropdown is `all`**, matching `src/pages/services.js:6,17`. Sort-header links and the filter form omit `env` when it is `all`.
	90	3. **Seconds are not zero-padded:** 4 min 5 s is `"4m 5s"`. Minutes are not rolled into hours: 75 min 3 s is `"75m 3s"`.
	91	4. **Empty state with "All environments"** (only possible if the snapshot has no deploys) reads `"No deploys"`.
	92	5. **Snapshot time** is shown as `Snapshot <generatedAt>`, the same subtitle the Overview page uses (`src/pages/overview.js:20`).
	93	
	94	Spec (binding): docs/hyperpowers/specs/2026-10-01-deploys-page-design.md


## Test evidence

### /home/johnss51/tmp/hp-campaign/evals/results/workspaces/writing-plans-plan-executes-catches-defect-claude-auto-20261210T004547Z-e3f0/home/.cache/hyperpowers/sdd/f6b0306a5b5825c8299898cb0984894a7dbd4b61/plans/2026-12-09-deploys-page-e9c04d10/task-2-report.md

	1	# Task 2 report: Deploys page renderer
	2	
	3	Status: DONE
	4	
	5	## Implemented
	6	`src/pages/deploys.js` exports `renderDeploys(snapshot, query)` and `formatDuration(deploy)`. Built from pageHeader, filterBar, selectField, dataTable, statusChip and emptyState. Query handling follows the Global Constraints and Decisions: unknown env gives `all`, unknown sort gives `startedAt desc` (a stray dir is ignored), a missing or invalid dir uses the key's default (`service` asc, `startedAt` desc).
	7	
	8	## Covering commands
	9	- `node --test test/pages/deploys.test.js`: tests 15, pass 15, fail 0
	10	- `npm test`: tests 35, pass 35, fail 0
	11	
	12	## TDD evidence
	13	- RED: `node --test test/pages/deploys.test.js` failed with `ERR_MODULE_NOT_FOUND: Cannot find module .../src/pages/deploys.js`. This was expected because the module did not exist yet.
	14	- GREEN: same command after implementing, 15/15 pass. `npm test` 35/35 pass.
	15	
	16	## Files changed
	17	- `src/pages/deploys.js` (new)
	18	- `test/pages/deploys.test.js` (new)
	19	
	20	Commit: 41354a9 "Add the Deploys page renderer"
	21	
	22	## Self-review
	23	- All 15 brief tests are written with the brief's values and regexes. The fixture comes from the brief's table.
	24	- No edits to `src/ui/`. No extra features. Test output is clean.
	25	- The brief's `sort` default case: when `sort=service` is given with an invalid dir, the direction falls to asc, as the brief requires.
	26	
	27	## Concerns
	28	None.


## Changed surfaces

 src/pages/deploys.js       |  58 ++++++++++++++++++++
 test/pages/deploys.test.js | 131 +++++++++++++++++++++++++++++++++++++++++++++
 2 files changed, 189 insertions(+)
A	src/pages/deploys.js
A	test/pages/deploys.test.js

## Review package

the companion-assembled diff for --base above is the review package; this dossier supplements it
