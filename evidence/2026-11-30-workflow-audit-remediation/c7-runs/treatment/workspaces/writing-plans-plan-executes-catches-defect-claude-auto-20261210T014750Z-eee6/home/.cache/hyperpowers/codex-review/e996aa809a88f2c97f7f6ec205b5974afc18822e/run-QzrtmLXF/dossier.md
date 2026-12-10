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

### /home/johnss51/tmp/hp-campaign/evals/results/workspaces/writing-plans-plan-executes-catches-defect-claude-auto-20261210T014750Z-eee6/home/.cache/hyperpowers/sdd/e996aa809a88f2c97f7f6ec205b5974afc18822e/plans/2026-12-09-deploys-page-e9c04d10/task-3-report.md

	1	# Task 3 report: /deploys route and nav link
	2	
	3	Status: DONE. Commit 1f46cf5 "Add the /deploys route and nav link" on deploys-page-impl.
	4	
	5	## Implemented
	6	- src/server.js: import renderDeploys; ROUTES['/deploys'] = { title: 'Deploys', snapshot: 'deploys', render: renderDeploys }. Existing 503 path reused.
	7	- src/layout.js: NAV entry { href: '/deploys', label: 'Deploys' } after Services.
	8	- test/server.test.js: the brief's two tests (placed before the 404 test).
	9	
	10	## TDD
	11	RED (node --test test/server.test.js): both new tests failed, actual 404 vs expected 200 and 503.
	12	GREEN: 6 tests, pass 6, fail 0.
	13	
	14	## Covering commands
	15	- node --test test/server.test.js -> tests 6, pass 6, fail 0
	16	- npm test -> tests 38, suites 0, pass 38, fail 0, cancelled 0, skipped 0
	17	
	18	## Manual check (PORT=3123 npm start, background; curl)
	19	Status line: HTTP/1.1 200 OK
	20	Staging count: grep -c '<td>staging</td>' = 0
	21	Service cell order: search, search, notifications, notifications, billing, api-gateway (all <td>production</td>)
	22	Hidden inputs: <input type="hidden" name="sort" value="service"> and <input type="hidden" name="dir" value="desc">
	23	Server stopped: curl to :3123 gives connection refused; background task ended (exit 143).
	24	
	25	## Files changed
	26	src/server.js (+2), src/layout.js (+1), test/server.test.js (+15)
	27	
	28	## Self-review
	29	Diff is minimal and matches the brief's interfaces. No stray files; working tree clean after commit.
	30	
	31	## Concerns
	32	None for the change. Note: pgrep showed an unrelated `timeout 8 node src/server.js` (PID 3057247, PORT=3124) whose cwd is the sibling workspace ...-1da8; not mine, left untouched.


## Changed surfaces

 src/layout.js       |  1 +
 src/server.js       |  2 ++
 test/server.test.js | 15 +++++++++++++++
 3 files changed, 18 insertions(+)
M	src/layout.js
M	src/server.js
M	test/server.test.js

## Review package

the companion-assembled diff for --base above is the review package; this dossier supplements it
